import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  manifest: {
    name: 'ClipDesk',
    description: '划词便签、稍后读',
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
      'contextMenus',
      'tabs',
    ],
    host_permissions: ['<all_urls>'],
  },
});
