import type { ClipNote } from './types';

export const STICKY_COLORS = [
  '#fef9c3',
  '#fde68a',
  '#fecdd3',
  '#bbf7d0',
  '#bfdbfe',
  '#e9d5ff',
  '#fed7aa',
];

export function pickStickyColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash + seed.charCodeAt(i) * (i + 1)) | 0;
  }
  return STICKY_COLORS[Math.abs(hash) % STICKY_COLORS.length];
}

export function stickyBg(note: ClipNote): string {
  return note.color ?? pickStickyColor(note.id);
}

export function formatClipTime(ts: number): string {
  return new Date(ts).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function stickyRotation(id: string): number {
  let hash = 0;
  for (const c of id) hash = (hash + c.charCodeAt(0)) | 0;
  return ((hash % 7) - 3) * 0.6;
}
