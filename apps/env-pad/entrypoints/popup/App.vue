<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import EnvConfigCard from '../../components/EnvConfigCard.vue';
import { detectEnv, getOriginFromUrl } from '../../utils/env';
import { sendMessage } from '../../utils/messaging';
import type { EnvConfig, EnvSettings } from '../../utils/types';

type TabId = 'env' | 'tools';

const tab = ref<TabId>('env');
const settings = ref<EnvSettings | null>(null);
type ActiveTab = Awaited<ReturnType<typeof browser.tabs.query>>[number];
const currentTab = ref<ActiveTab | undefined>(undefined);
const status = ref('');
const statusError = ref(false);
const loading = ref(false);

const pageUrl = computed(() => currentTab.value?.url ?? '');

const currentEnvDisplay = computed(() => {
  const url = pageUrl.value;
  if (!url || !settings.value) return null;
  return detectEnv(url, settings.value.envConfigs);
});

async function loadCurrentTab() {
  const [t] = await browser.tabs.query({ active: true, currentWindow: true });
  currentTab.value = t;
}

async function refresh() {
  settings.value = (await sendMessage<EnvSettings>({ type: 'GET_SETTINGS' })) ?? null;
}

async function toggleEnvBadge() {
  if (!settings.value) return;
  const next = { ...settings.value, showEnvBadge: !settings.value.showEnvBadge };
  await sendMessage({ type: 'SAVE_SETTINGS', settings: next });
  settings.value = next;
  setStatus(next.showEnvBadge ? '已开启环境角标' : '已关闭环境角标');
}

function isConfigActive(config: EnvConfig): boolean {
  return currentEnvDisplay.value?.env === config.env;
}

async function clearSiteCache() {
  const url = currentTab.value?.url;
  const origin = url ? getOriginFromUrl(url) : null;
  if (!origin) {
    setStatus('无法解析当前站点', true);
    return;
  }
  if (!confirm(`确定清理 ${origin} 的缓存与站点数据？`)) return;

  loading.value = true;
  try {
    await sendMessage({ type: 'CLEAR_SITE_DATA', origin });
    setStatus('已清理，正在刷新页面…');
    if (currentTab.value?.id) {
      await browser.tabs.reload(currentTab.value.id);
    }
  } catch {
    setStatus('清理失败', true);
  } finally {
    loading.value = false;
  }
}

function setStatus(msg: string, error = false) {
  status.value = msg;
  statusError.value = error;
  if (!error) setTimeout(() => { status.value = ''; }, 3000);
}

function openOptions() {
  browser.runtime.openOptionsPage();
}

onMounted(async () => {
  await loadCurrentTab();
  await refresh();
});
</script>

<template>
  <header class="app-header">
    <h1 style="font-size: 16px">EnvPad</h1>
    <button class="secondary" type="button" style="font-size: 11px; padding: 4px 8px" @click="openOptions">
      设置
    </button>
  </header>

  <nav class="tabs">
    <button type="button" class="tab" :class="{ active: tab === 'env' }" @click="tab = 'env'">
      环境
    </button>
    <button type="button" class="tab" :class="{ active: tab === 'tools' }" @click="tab = 'tools'">
      工具
    </button>
  </nav>

  <div class="panel">
    <section v-show="tab === 'env'">
      <article
        v-if="currentEnvDisplay"
        class="card env-current-card"
        :style="{ borderColor: currentEnvDisplay.color }"
      >
        <p class="card-meta">当前页面环境</p>
        <p class="env-current-card__label" :style="{ color: currentEnvDisplay.color }">
          {{ currentEnvDisplay.label }}
        </p>
        <p v-if="pageUrl" class="card-meta env-current-card__url">{{ pageUrl }}</p>
      </article>

      <div class="actions-bar">
        <button type="button" class="secondary" @click="toggleEnvBadge">
          {{ settings?.showEnvBadge ? '关闭角标' : '开启角标' }}
        </button>
        <button type="button" @click="openOptions">编辑环境 URL</button>
      </div>

      <div v-if="settings" class="list">
        <EnvConfigCard
          v-for="config in settings.envConfigs"
          :key="config.env"
          :config="config"
          :active="isConfigActive(config)"
          :page-url="pageUrl"
        />
      </div>
    </section>

    <section v-show="tab === 'tools'">
      <p style="color: var(--muted); margin-bottom: 12px; line-height: 1.5">
        清理当前标签页对应站点的 Cookie、LocalStorage、IndexedDB、Cache 等数据，并刷新页面。
      </p>
      <button class="danger" type="button" :disabled="loading" @click="clearSiteCache">
        {{ loading ? '清理中…' : '一键清理当前站点缓存' }}
      </button>
      <p v-if="currentTab?.url" class="card-meta" style="margin-top: 12px; word-break: break-all">
        {{ currentTab.url }}
      </p>
    </section>

    <p v-if="status" class="status" :class="{ error: statusError, ok: !statusError }">
      {{ status }}
    </p>
  </div>
</template>
