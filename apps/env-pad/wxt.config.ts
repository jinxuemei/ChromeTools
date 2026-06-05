import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  manifest: {
    name: 'EnvPad',
    description: '环境标识、站点缓存清理',
    default_locale: 'zh_CN',
    icons: {
      16: '/icon/16.png',
      32: '/icon/32.png',
      48: '/icon/48.png',
      128: '/icon/128.png',
    },
    permissions: [
      'storage',
      'activeTab',
      'browsingData',
      'tabs',
    ],
    host_permissions: ['<all_urls>'],
  },
});
