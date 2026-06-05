<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { getSettings, saveSettings } from '../../utils/storage';
import type { ClipSettings } from '../../utils/types';

const settings = ref<ClipSettings>({
  showNotepadFab: true,
});
const saved = ref(false);

async function persist() {
  await saveSettings(settings.value);
  saved.value = true;
  setTimeout(() => { saved.value = false; }, 2000);
}

onMounted(async () => {
  settings.value = await getSettings();
});
</script>

<template>
  <div class="panel options-env">
    <section class="card notepad-settings-card">
      <h1>划词记事本</h1>
      <p class="intro">
        在普通网页划词后可将内容存入便签；也可通过浮动按钮打开便签本。
      </p>
      <label class="checkbox-row">
        <input v-model="settings.showNotepadFab" type="checkbox" />
        <span>在网页右下角显示划词记事本按钮（📝）</span>
      </label>
    </section>

    <div class="actions-bar sticky-actions">
      <button type="button" @click="persist">保存配置</button>
    </div>

    <p v-if="saved" class="status ok">已保存，刷新已打开页面后生效</p>
  </div>
</template>
