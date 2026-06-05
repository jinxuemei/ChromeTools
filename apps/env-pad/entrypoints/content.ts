import { detectEnv } from '../utils/env';
import { sendMessage } from '../utils/messaging';
import type { EnvSettings } from '../utils/types';

const BADGE_ID = 'env-pad-env-badge';

function isRestrictedPage(): boolean {
  const p = location.protocol;
  return (
    p === 'chrome:'
    || p === 'chrome-extension:'
    || p === 'edge:'
    || p === 'about:'
    || p === 'moz-extension:'
  );
}

function createEnvBadge(display: { label: string; color: string }): HTMLDivElement {
  let badge = document.getElementById(BADGE_ID) as HTMLDivElement | null;
  if (badge) return badge;

  badge = document.createElement('div');
  badge.id = BADGE_ID;
  Object.assign(badge.style, {
    position: 'fixed',
    top: '12px',
    right: '12px',
    zIndex: '2147483645',
    padding: '4px 10px',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.05em',
    fontFamily: 'ui-monospace, monospace',
    color: '#fff',
    pointerEvents: 'none',
    boxShadow: '0 2px 8px rgba(0,0,0,.2)',
  });
  document.documentElement.appendChild(badge);
  return badge;
}

async function updateEnvBadge(): Promise<void> {
  const settings = (await sendMessage<EnvSettings>({ type: 'GET_SETTINGS' })) ?? {
    showEnvBadge: true,
    envConfigs: [],
  };

  const display = detectEnv(location.href, settings.envConfigs);
  if (!settings.showEnvBadge) {
    document.getElementById(BADGE_ID)?.remove();
    return;
  }

  const badge = createEnvBadge(display);
  badge.textContent = display.label;
  badge.style.background = display.color;
}

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  main() {
    if (isRestrictedPage()) return;

    updateEnvBadge();

    browser.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.settings) {
        updateEnvBadge();
      }
    });
  },
});
