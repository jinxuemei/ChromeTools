import { normalizeEnvConfigs } from './env';
import type { EnvSettings, LegacyEnvRule } from './types';
import { DEFAULT_ENV_CONFIGS } from './types';

const SETTINGS_KEY = 'settings';

type StoredSettings = Partial<EnvSettings> & {
  envRules?: LegacyEnvRule[];
  showNotepadFab?: boolean;
};

function migrateSettings(raw: StoredSettings | undefined): EnvSettings {
  if (!raw) {
    return {
      envConfigs: normalizeEnvConfigs(DEFAULT_ENV_CONFIGS),
      showEnvBadge: true,
    };
  }

  if (raw.envConfigs?.length) {
    return {
      envConfigs: normalizeEnvConfigs(raw.envConfigs),
      showEnvBadge: raw.showEnvBadge ?? true,
    };
  }

  const configs = normalizeEnvConfigs(DEFAULT_ENV_CONFIGS);
  if (raw.envRules?.length) {
    for (const rule of raw.envRules) {
      const card = configs.find((c) => c.env === rule.env);
      if (card && rule.pattern && !card.urls.includes(rule.pattern)) {
        card.urls.push(rule.pattern);
      }
    }
  }

  return {
    envConfigs: configs,
    showEnvBadge: raw.showEnvBadge ?? true,
  };
}

export async function getSettings(): Promise<EnvSettings> {
  const result = await browser.storage.local.get(SETTINGS_KEY);
  return migrateSettings(result[SETTINGS_KEY] as StoredSettings | undefined);
}

export async function saveSettings(settings: EnvSettings): Promise<void> {
  const normalized: EnvSettings = {
    showEnvBadge: settings.showEnvBadge,
    envConfigs: normalizeEnvConfigs(settings.envConfigs),
  };
  await browser.storage.local.set({ [SETTINGS_KEY]: normalized });
}

export async function clearSiteData(origin: string): Promise<void> {
  await browser.browsingData.remove(
    { origins: [origin] },
    {
      cache: true,
      cacheStorage: true,
      cookies: true,
      fileSystems: true,
      indexedDB: true,
      localStorage: true,
      serviceWorkers: true,
      webSQL: true,
    },
  );
}
