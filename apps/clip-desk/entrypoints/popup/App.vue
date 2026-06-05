<script setup lang="ts">
import { onMounted, ref } from 'vue';
import StickyNotepad from '../../components/StickyNotepad.vue';
import { sendMessage } from '../../utils/messaging';
import type { ReadLaterItem } from '../../utils/types';

type TabId = 'clips' | 'later';

const tab = ref<TabId>('clips');
const notepadRef = ref<InstanceType<typeof StickyNotepad> | null>(null);
const readLater = ref<ReadLaterItem[]>([]);
type ActiveTab = Awaited<ReturnType<typeof browser.tabs.query>>[number];
const currentTab = ref<ActiveTab | undefined>(undefined);
const status = ref('');
const statusError = ref(false);

async function loadCurrentTab() {
  const [t] = await browser.tabs.query({ active: true, currentWindow: true });
  currentTab.value = t;
}

async function refresh() {
  readLater.value = (await sendMessage<ReadLaterItem[]>({ type: 'GET_READ_LATER' })) ?? [];
  await notepadRef.value?.refresh();
}

async function savePageToReadLater() {
  const t = currentTab.value;
  if (!t?.url) {
    setStatus('无法获取当前页面', true);
    return;
  }
  await sendMessage({
    type: 'SAVE_READ_LATER',
    item: { title: t.title ?? t.url, url: t.url, tags: [] },
  });
  await refresh();
  setStatus('已加入稍后读');
}

async function removeLater(id: string) {
  await sendMessage({ type: 'DELETE_READ_LATER', id });
  await refresh();
}

async function toggleLater(item: ReadLaterItem) {
  await sendMessage({
    type: 'TOGGLE_READ_LATER',
    id: item.id,
    read: !item.read,
  });
  await refresh();
}

function setStatus(msg: string, error = false) {
  status.value = msg;
  statusError.value = error;
  if (!error) setTimeout(() => { status.value = ''; }, 3000);
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function openOptions() {
  browser.runtime.openOptionsPage();
}

function openUrl(url: string) {
  browser.tabs.create({ url });
}

onMounted(async () => {
  await loadCurrentTab();
  await refresh();
});
</script>

<template>
  <header class="app-header">
    <h1 style="font-size: 16px">ClipDesk</h1>
    <button class="secondary" type="button" style="font-size: 11px; padding: 4px 8px" @click="openOptions">
      设置
    </button>
  </header>

  <nav class="tabs">
    <button type="button" class="tab" :class="{ active: tab === 'clips' }" @click="tab = 'clips'">
      便签
    </button>
    <button type="button" class="tab" :class="{ active: tab === 'later' }" @click="tab = 'later'">
      稍后读
    </button>
  </nav>

  <div class="panel">
    <section v-show="tab === 'clips'" class="clips-section">
      <StickyNotepad ref="notepadRef" compact @status="setStatus" />
    </section>

    <section v-show="tab === 'later'">
      <div class="actions-bar">
        <button type="button" @click="savePageToReadLater">保存当前页</button>
      </div>
      <p v-if="readLater.length === 0" class="empty">暂无稍后读文章</p>
      <div v-else class="list">
        <article v-for="item in readLater" :key="item.id" class="card">
          <p class="card-title">
            {{ item.title }}
            <span class="badge-read" :class="item.read ? '' : 'badge-unread'">
              {{ item.read ? '已读' : '未读' }}
            </span>
          </p>
          <p class="card-meta">{{ formatTime(item.createdAt) }}</p>
          <div class="card-actions">
            <button class="secondary" type="button" @click="openUrl(item.url)">打开</button>
            <button class="secondary" type="button" @click="toggleLater(item)">
              {{ item.read ? '标为未读' : '标为已读' }}
            </button>
            <button class="danger" type="button" @click="removeLater(item.id)">删除</button>
          </div>
        </article>
      </div>
    </section>

    <p v-if="status" class="status" :class="{ error: statusError, ok: !statusError }">
      {{ status }}
    </p>
  </div>
</template>
