<script setup lang="ts">
import { ref } from 'vue';
import { configMatchesUrl } from '../utils/env';
import {
  ENV_COLORS,
  ENV_DESCRIPTIONS,
  type EnvConfig,
  type EnvType,
} from '../utils/types';

const props = defineProps<{
  config: EnvConfig;
  editable?: boolean;
  active?: boolean;
  pageUrl?: string;
}>();

const emit = defineEmits<{
  update: [config: EnvConfig];
}>();

const newUrl = ref('');

function patch(partial: Partial<EnvConfig>) {
  emit('update', { ...props.config, ...partial });
}

function addUrl() {
  const value = newUrl.value.trim();
  if (!value) return;
  if (props.config.urls.includes(value)) {
    newUrl.value = '';
    return;
  }
  patch({ urls: [...props.config.urls, value] });
  newUrl.value = '';
}

function removeUrl(index: number) {
  patch({ urls: props.config.urls.filter((_, i) => i !== index) });
}

function addPageUrl() {
  if (!props.pageUrl) return;
  try {
    const host = new URL(props.pageUrl).hostname;
    if (!host || props.config.urls.includes(host)) return;
    patch({ urls: [...props.config.urls, host] });
  } catch {
    /* ignore */
  }
}

const envKey = props.config.env as Exclude<EnvType, 'unknown'>;
const isProdFallback = props.config.env === 'prod' && props.config.urls.length === 0;

const matchesCurrent = () => {
  if (!props.pageUrl) return false;
  if (props.active !== undefined) return props.active;
  return configMatchesUrl(props.config, props.pageUrl);
};
</script>

<template>
  <article
    class="env-card card"
    :class="{ 'env-card--active': matchesCurrent() }"
    :style="{ '--env-color': ENV_COLORS[config.env] }"
  >
    <header class="env-card__header">
      <span class="env-card__badge">{{ config.label }}</span>
      <div class="env-card__meta">
        <strong class="env-card__title">{{ ENV_DESCRIPTIONS[envKey] }}</strong>
        <span v-if="matchesCurrent()" class="env-card__hit">当前匹配</span>
      </div>
      <label v-if="editable" class="env-card__toggle">
        <input
          type="checkbox"
          :checked="config.enabled"
          @change="patch({ enabled: ($event.target as HTMLInputElement).checked })"
        />
        启用
      </label>
      <span v-else-if="!config.enabled" class="env-card__disabled">已禁用</span>
    </header>

    <p v-if="isProdFallback" class="env-card__hint">
      未配置 URL 时，未匹配其他环境的页面将视为生产环境。
    </p>
    <p v-else class="env-card__hint">
      支持：域名 <code>dev.example.com</code>、通配 <code>*.dev.com</code>、前缀 <code>https://test.app/</code>
    </p>

    <ul v-if="config.urls.length" class="url-list">
      <li v-for="(url, index) in config.urls" :key="`${config.env}-${url}-${index}`" class="url-chip">
        <code>{{ url }}</code>
        <button
          v-if="editable"
          type="button"
          class="url-chip__remove"
          title="移除"
          @click="removeUrl(index)"
        >
          ×
        </button>
      </li>
    </ul>
    <p v-else class="env-card__empty">暂无 URL，{{ editable ? '在下方添加' : '请在设置页配置' }}</p>

    <div v-if="editable" class="env-card__add">
      <input
        v-model="newUrl"
        type="text"
        placeholder="输入域名或 URL 片段后回车"
        @keydown.enter.prevent="addUrl"
      />
      <div class="card-actions">
        <button type="button" @click="addUrl">添加 URL</button>
        <button
          v-if="pageUrl"
          type="button"
          class="secondary"
          @click="addPageUrl"
        >
          添加当前页域名
        </button>
      </div>
    </div>
  </article>
</template>
