import {
  DEFAULT_ENV_CONFIGS,
  ENV_COLORS,
  ENV_LABELS,
  ENV_MATCH_ORDER,
  type EnvConfig,
  type EnvDisplay,
  type EnvType,
} from './types';

const NON_CONFIGURABLE: EnvType[] = ['unknown'];

export function urlPatternMatches(pageUrl: string, pattern: string): boolean {
  const p = pattern.trim().toLowerCase();
  if (!p) return false;

  try {
    const u = new URL(pageUrl);
    const host = u.hostname.toLowerCase();
    const full = pageUrl.toLowerCase();

    if (p.includes('://')) {
      const normalized = p.replace(/\/$/, '');
      return full.startsWith(normalized) || full.startsWith(`${normalized}/`);
    }

    if (p.startsWith('*.')) {
      const suffix = p.slice(2);
      return host === suffix || host.endsWith(`.${suffix}`);
    }

    if (p.startsWith('.')) {
      const bare = p.slice(1);
      return host === bare || host.endsWith(p) || host.includes(p);
    }

    if (host === p) return true;
    if (host.endsWith(`.${p}`)) return true;
    return host.includes(p);
  } catch {
    return pageUrl.toLowerCase().includes(p);
  }
}

export function configMatchesUrl(config: EnvConfig, url: string): boolean {
  if (!config.enabled || config.urls.length === 0) return false;
  return config.urls.some((pattern) => urlPatternMatches(url, pattern));
}

export function detectEnv(
  url: string,
  configs: EnvConfig[] = DEFAULT_ENV_CONFIGS,
): EnvDisplay {
  if (
    !url
    || url.startsWith('chrome://')
    || url.startsWith('chrome-extension://')
    || url.startsWith('edge://')
    || url.startsWith('about:')
  ) {
    return { env: 'unknown', label: ENV_LABELS.unknown, color: ENV_COLORS.unknown };
  }

  const byEnv = new Map(configs.map((c) => [c.env, c]));

  for (const env of ENV_MATCH_ORDER) {
    if (env === 'prod' || NON_CONFIGURABLE.includes(env)) continue;
    const config = byEnv.get(env);
    if (!config?.enabled) continue;
    if (configMatchesUrl(config, url)) {
      return toDisplay(config);
    }
  }

  const prod = byEnv.get('prod');
  if (prod?.enabled) {
    if (prod.urls.length === 0) return toDisplay(prod);
    if (configMatchesUrl(prod, url)) return toDisplay(prod);
  }

  return { env: 'unknown', label: ENV_LABELS.unknown, color: ENV_COLORS.unknown };
}

function toDisplay(config: EnvConfig): EnvDisplay {
  return {
    env: config.env,
    label: config.label || ENV_LABELS[config.env],
    color: ENV_COLORS[config.env],
  };
}

export function getOriginFromUrl(url: string): string | null {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

/** 从当前页面 URL 提取可填入配置的 host 片段 */
export function suggestUrlPattern(pageUrl: string): string {
  try {
    const u = new URL(pageUrl);
    return u.hostname;
  } catch {
    return pageUrl;
  }
}

export function normalizeEnvConfigs(configs: EnvConfig[]): EnvConfig[] {
  return ENV_MATCH_ORDER.filter((e) => e !== 'unknown').map((env) => {
    const existing = configs.find((c) => c.env === env);
    const defaults = DEFAULT_ENV_CONFIGS.find((c) => c.env === env)!;
    return {
      env,
      label: existing?.label?.trim() || defaults.label,
      enabled: existing?.enabled ?? defaults.enabled,
      urls: [...(existing?.urls ?? defaults.urls)],
    };
  });
}
