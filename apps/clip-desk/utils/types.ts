export interface ClipNote {
  id: string;
  text: string;
  note?: string;
  color?: string;
  tags: string[];
  pageTitle: string;
  pageUrl: string;
  createdAt: number;
}

export interface ReadLaterItem {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  tags: string[];
  read: boolean;
  createdAt: number;
}

export interface ClipSettings {
  showNotepadFab: boolean;
}

export type MessagePayload =
  | { type: 'SAVE_CLIP'; clip: Omit<ClipNote, 'id' | 'createdAt'> }
  | { type: 'SAVE_READ_LATER'; item: Omit<ReadLaterItem, 'id' | 'createdAt' | 'read'> }
  | { type: 'GET_SETTINGS' }
  | { type: 'SAVE_SETTINGS'; settings: ClipSettings }
  | { type: 'GET_CLIPS' }
  | { type: 'CREATE_CLIP'; clip: Omit<ClipNote, 'id' | 'createdAt'> }
  | { type: 'UPDATE_CLIP'; id: string; patch: Partial<Pick<ClipNote, 'text' | 'note' | 'color'>> }
  | { type: 'GET_READ_LATER' }
  | { type: 'DELETE_CLIP'; id: string }
  | { type: 'NOTEPAD_OPEN' }
  | { type: 'NOTEPAD_TOGGLE' }
  | { type: 'DELETE_READ_LATER'; id: string }
  | { type: 'TOGGLE_READ_LATER'; id: string; read: boolean };
