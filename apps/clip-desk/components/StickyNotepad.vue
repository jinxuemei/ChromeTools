<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { formatClipTime, stickyBg, stickyRotation } from '../utils/sticky';
import { sendMessage } from '../utils/messaging';
import type { ClipNote } from '../utils/types';

const props = defineProps<{
  compact?: boolean;
}>();

const emit = defineEmits<{
  status: [msg: string, error?: boolean];
}>();

const clips = ref<ClipNote[]>([]);
const draft = ref('');
const saveTimers = new Map<string, ReturnType<typeof setTimeout>>();

async function refresh() {
  clips.value = (await sendMessage<ClipNote[]>({ type: 'GET_CLIPS' })) ?? [];
}

function scheduleSave(id: string, patch: { text?: string; note?: string }) {
  const prev = saveTimers.get(id);
  if (prev) clearTimeout(prev);
  saveTimers.set(
    id,
    setTimeout(async () => {
      saveTimers.delete(id);
      await sendMessage({ type: 'UPDATE_CLIP', id, patch });
    }, 450),
  );
}

async function addDraft() {
  const text = draft.value.trim();
  await sendMessage({
    type: 'CREATE_CLIP',
    clip: {
      text,
      note: '',
      tags: [],
      pageTitle: '',
      pageUrl: '',
    },
  });
  draft.value = '';
  await refresh();
  emit('status', text ? '已添加便签' : '已添加空白便签');
}

async function removeClip(id: string) {
  if (!confirm('删除这条便签？')) return;
  await sendMessage({ type: 'DELETE_CLIP', id });
  await refresh();
}

async function openPageNotepad() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    emit('status', '无法打开当前页的记事本', true);
    return;
  }
  try {
    await browser.tabs.sendMessage(tab.id, { type: 'NOTEPAD_OPEN' });
    emit('status', '已在网页打开记事本');
    window.close();
  } catch {
    emit('status', '请刷新页面后再试（需可注入脚本的普通网页）', true);
  }
}

function openUrl(url: string) {
  if (url) browser.tabs.create({ url });
}

onMounted(refresh);

defineExpose({ refresh });
</script>

<template>
  <div class="notepad" :class="{ 'notepad--compact': compact }">
    <div class="notepad-toolbar actions-bar">
      <button type="button" @click="openPageNotepad">网页便签本</button>
      <button type="button" class="secondary" @click="addDraft">+ 新建</button>
    </div>

    <div class="notepad-draft">
      <textarea
        v-model="draft"
        placeholder="写一条新便签…"
        rows="2"
        @keydown.enter.ctrl.prevent="addDraft"
      />
    </div>

    <div v-if="clips.length === 0" class="empty notepad-empty">
      划词后选「存入便签」，或点「网页便签本」在页面上使用
    </div>

    <div v-else class="notepad-board">
      <article
        v-for="item in clips"
        :key="item.id"
        class="sticky-note"
        :style="{
          '--sticky-bg': stickyBg(item),
          '--sticky-rot': `${stickyRotation(item.id)}deg`,
        }"
      >
        <textarea
          class="sticky-note__body"
          :value="item.text"
          placeholder="便签内容…"
          @input="scheduleSave(item.id, { text: ($event.target as HTMLTextAreaElement).value })"
        />
        <input
          class="sticky-note__memo"
          type="text"
          :value="item.note ?? ''"
          placeholder="备注…"
          @input="scheduleSave(item.id, { note: ($event.target as HTMLInputElement).value })"
        />
        <footer class="sticky-note__foot">
          <button
            v-if="item.pageUrl"
            type="button"
            class="linkish"
            @click="openUrl(item.pageUrl)"
          >
            {{ item.pageTitle || '来源' }}
          </button>
          <span class="sticky-note__time">{{ formatClipTime(item.createdAt) }}</span>
          <button type="button" class="danger linkish" @click="removeClip(item.id)">删除</button>
        </footer>
      </article>
    </div>
  </div>
</template>
