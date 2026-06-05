import {
  addClip,
  addReadLater,
  deleteClip,
  deleteReadLater,
  getClips,
  getReadLater,
  getSettings,
  saveSettings,
  toggleReadLater,
  updateClip,
} from '../utils/storage';
import type { MessagePayload } from '../utils/types';

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(() => {
    browser.contextMenus.create({
      id: 'save-selection',
      title: '存入划词便签',
      contexts: ['selection'],
    });
    browser.contextMenus.create({
      id: 'open-notepad',
      title: '打开划词记事本',
      contexts: ['page', 'selection'],
    });
    browser.contextMenus.create({
      id: 'save-page-read-later',
      title: '添加到稍后读',
      contexts: ['page'],
    });
  });

  browser.contextMenus.onClicked.addListener(async (info, tab) => {
    if (!tab?.id) return;

    if (info.menuItemId === 'save-selection' && info.selectionText) {
      await addClip({
        text: info.selectionText,
        tags: [],
        pageTitle: tab.title ?? '',
        pageUrl: tab.url ?? '',
      });
      try {
        await browser.action.setBadgeText({ tabId: tab.id, text: '✓' });
        setTimeout(() => browser.action.setBadgeText({ tabId: tab.id, text: '' }), 2000);
      } catch {
        /* ignore */
      }
      return;
    }

    if (info.menuItemId === 'open-notepad' && tab.id) {
      try {
        await browser.tabs.sendMessage(tab.id, { type: 'NOTEPAD_OPEN' });
      } catch {
        /* 页面尚未注入 content script */
      }
      return;
    }

    if (info.menuItemId === 'save-page-read-later' && tab.url) {
      await addReadLater({
        title: tab.title ?? tab.url,
        url: tab.url,
        tags: [],
      });
    }
  });

  browser.runtime.onMessage.addListener((message: MessagePayload, _sender, sendResponse) => {
    const handle = async () => {
      switch (message.type) {
        case 'SAVE_CLIP':
          return addClip(message.clip);
        case 'CREATE_CLIP':
          return addClip(message.clip);
        case 'UPDATE_CLIP':
          return updateClip(message.id, message.patch);
        case 'SAVE_READ_LATER':
          return addReadLater(message.item);
        case 'GET_SETTINGS':
          return getSettings();
        case 'SAVE_SETTINGS':
          await saveSettings(message.settings);
          return { ok: true };
        case 'GET_CLIPS':
          return getClips();
        case 'GET_READ_LATER':
          return getReadLater();
        case 'DELETE_CLIP':
          await deleteClip(message.id);
          return { ok: true };
        case 'DELETE_READ_LATER':
          await deleteReadLater(message.id);
          return { ok: true };
        case 'TOGGLE_READ_LATER':
          await toggleReadLater(message.id, message.read);
          return { ok: true };
        default:
          return null;
      }
    };

    handle().then(sendResponse);
    return true;
  });
});
