<script setup lang="ts">
import { onMounted, ref } from 'vue';
import EnvConfigCard from '../../components/EnvConfigCard.vue';
import { getSettings, saveSettings } from '../../utils/storage';
import { DEFAULT_ENV_CONFIGS, type EnvConfig, type EnvSettings } from '../../utils/types';

const settings = ref<EnvSettings>({
  showEnvBadge: true,
  envConfigs: [...DEFAULT_ENV_CONFIGS],
});
const saved = ref(false);
const pageUrl = ref('');

function updateConfig(index: number, config: EnvConfig) {
  settings.value.envConfigs[index] = config;
}

async function persist() {
  await saveSettings(settings.value);
  saved.value = true;
  setTimeout(() => { saved.value = false; }, 2000);
}

function resetDefaults() {
  settings.value.envConfigs = DEFAULT_ENV_CONFIGS.map((c) => ({
    ...c,
    urls: [...c.urls],
  }));
}

onMounted(async () => {
  settings.value = await getSettings();
  try {
    const [t] = await browser.tabs.query({ active: true, currentWindow: true });
    pageUrl.value = t?.url ?? '';
  } catch {
    pageUrl.value = '';
  }
});
</script>

<template>
  <div class="panel options-env">
    <section class="env-settings-section">
      <h1>环境配置</h1>
      <p class="intro">
        每个环境一张卡片，可单独配置匹配的 URL / 域名。匹配顺序：LOCAL → DEV → TEST → STAGING → PROD。
      </p>

      <section class="card global-settings-card">
        <h2>全局显示</h2>
        <label class="checkbox-row">
          <input v-model="settings.showEnvBadge" type="checkbox" />
          <span>在网页右上角显示环境角标</span>
        </label>
      </section>

      <div class="list env-list">
        <EnvConfigCard
          v-for="(config, index) in settings.envConfigs"
          :key="config.env"
          :config="config"
          editable
          :page-url="pageUrl"
          @update="updateConfig(index, $event)"
        />
      </div>
    </section>

    <div class="actions-bar sticky-actions">
      <button type="button" class="secondary" @click="resetDefaults">恢复默认</button>
      <button type="button" @click="persist">保存配置</button>
    </div>

    <p v-if="saved" class="status ok">已保存，刷新已打开页面后角标会更新</p>
  </div>
</template>
