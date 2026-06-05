export type EnvType = 'local' | 'dev' | 'test' | 'staging' | 'prod' | 'unknown';

export interface EnvConfig {
  env: EnvType;
  label: string;
  enabled: boolean;
  urls: string[];
}

/** @deprecated 旧版规则，仅用于迁移 */
export interface LegacyEnvRule {
  id: string;
  pattern: string;
  env: EnvType;
  label?: string;
}

export interface EnvDisplay {
  env: EnvType;
  label: string;
  color: string;
}

export interface EnvSettings {
  envConfigs: EnvConfig[];
  showEnvBadge: boolean;
}

export type MessagePayload =
  | { type: 'CLEAR_SITE_DATA'; origin: string }
  | { type: 'GET_SETTINGS' }
  | { type: 'SAVE_SETTINGS'; settings: EnvSettings };

export const ENV_MATCH_ORDER: EnvType[] = ['local', 'dev', 'test', 'staging', 'prod'];

export const DEFAULT_ENV_CONFIGS: EnvConfig[] = [
  {
    env: 'local',
    label: 'LOCAL',
    enabled: true,
    urls: ['localhost', '127.0.0.1', '0.0.0.0'],
  },
  {
    env: 'dev',
    label: 'DEV',
    enabled: true,
    urls: ['dev.', '.dev.'],
  },
  {
    env: 'test',
    label: 'TEST',
    enabled: true,
    urls: ['test.', '.test.'],
  },
  {
    env: 'staging',
    label: 'STAGING',
    enabled: true,
    urls: ['staging.', 'stg.', '.staging.'],
  },
  {
    env: 'prod',
    label: 'PROD',
    enabled: true,
    urls: [],
  },
];

export const ENV_COLORS: Record<EnvType, string> = {
  local: '#6366f1',
  dev: '#22c55e',
  test: '#eab308',
  staging: '#f97316',
  prod: '#ef4444',
  unknown: '#94a3b8',
};

export const ENV_LABELS: Record<EnvType, string> = {
  local: 'LOCAL',
  dev: 'DEV',
  test: 'TEST',
  staging: 'STAGING',
  prod: 'PROD',
  unknown: 'UNKNOWN',
};

export const ENV_DESCRIPTIONS: Record<Exclude<EnvType, 'unknown'>, string> = {
  local: '本地开发',
  dev: '开发环境',
  test: '测试环境',
  staging: '预发布环境',
  prod: '生产环境（未匹配其他环境时默认）',
};
