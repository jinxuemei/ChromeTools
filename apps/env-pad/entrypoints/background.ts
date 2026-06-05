import { clearSiteData, getSettings, saveSettings } from '../utils/storage';
import type { MessagePayload } from '../utils/types';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message: MessagePayload, _sender, sendResponse) => {
    const handle = async () => {
      switch (message.type) {
        case 'CLEAR_SITE_DATA':
          await clearSiteData(message.origin);
          return { ok: true };
        case 'GET_SETTINGS':
          return getSettings();
        case 'SAVE_SETTINGS':
          await saveSettings(message.settings);
          return { ok: true };
        default:
          return null;
      }
    };

    handle().then(sendResponse);
    return true;
  });
});
