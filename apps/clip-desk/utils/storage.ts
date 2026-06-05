import { pickStickyColor } from './sticky';
import type { ClipNote, ClipSettings, ReadLaterItem } from './types';

const CLIPS_KEY = 'clips';
const READ_LATER_KEY = 'readLater';
const SETTINGS_KEY = 'settings';

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const DEFAULT_SETTINGS: ClipSettings = {
  showNotepadFab: true,
};

export async function getSettings(): Promise<ClipSettings> {
  const result = await browser.storage.local.get(SETTINGS_KEY);
  const raw = result[SETTINGS_KEY] as Partial<ClipSettings> | undefined;
  return {
    showNotepadFab: raw?.showNotepadFab ?? DEFAULT_SETTINGS.showNotepadFab,
  };
}

export async function saveSettings(settings: ClipSettings): Promise<void> {
  await browser.storage.local.set({
    [SETTINGS_KEY]: {
      showNotepadFab: settings.showNotepadFab,
    },
  });
}

export async function getClips(): Promise<ClipNote[]> {
  const result = await browser.storage.local.get(CLIPS_KEY);
  return (result[CLIPS_KEY] as ClipNote[] | undefined) ?? [];
}

export async function addClip(
  clip: Omit<ClipNote, 'id' | 'createdAt'>,
): Promise<ClipNote> {
  const clips = await getClips();
  const id = uid();
  const item: ClipNote = {
    ...clip,
    id,
    color: clip.color ?? pickStickyColor(id),
    createdAt: Date.now(),
  };
  await browser.storage.local.set({ [CLIPS_KEY]: [item, ...clips] });
  return item;
}

export async function updateClip(
  id: string,
  patch: Partial<Pick<ClipNote, 'text' | 'note' | 'color'>>,
): Promise<ClipNote | null> {
  const clips = await getClips();
  const index = clips.findIndex((c) => c.id === id);
  if (index < 0) return null;
  clips[index] = { ...clips[index], ...patch };
  await browser.storage.local.set({ [CLIPS_KEY]: clips });
  return clips[index];
}

export async function deleteClip(id: string): Promise<void> {
  const clips = await getClips();
  await browser.storage.local.set({
    [CLIPS_KEY]: clips.filter((c) => c.id !== id),
  });
}

export async function getReadLater(): Promise<ReadLaterItem[]> {
  const result = await browser.storage.local.get(READ_LATER_KEY);
  return (result[READ_LATER_KEY] as ReadLaterItem[] | undefined) ?? [];
}

export async function addReadLater(
  item: Omit<ReadLaterItem, 'id' | 'createdAt' | 'read'>,
): Promise<ReadLaterItem> {
  const list = await getReadLater();
  const existing = list.find((i) => i.url === item.url);
  if (existing) return existing;

  const entry: ReadLaterItem = {
    ...item,
    id: uid(),
    read: false,
    createdAt: Date.now(),
  };
  await browser.storage.local.set({ [READ_LATER_KEY]: [entry, ...list] });
  return entry;
}

export async function deleteReadLater(id: string): Promise<void> {
  const list = await getReadLater();
  await browser.storage.local.set({
    [READ_LATER_KEY]: list.filter((i) => i.id !== id),
  });
}

export async function toggleReadLater(id: string, read: boolean): Promise<void> {
  const list = await getReadLater();
  await browser.storage.local.set({
    [READ_LATER_KEY]: list.map((i) => (i.id === id ? { ...i, read } : i)),
  });
}
