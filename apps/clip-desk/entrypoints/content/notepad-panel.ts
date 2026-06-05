import { formatClipTime, stickyBg, stickyRotation } from '../../utils/sticky';
import { sendMessage } from '../../utils/messaging';
import type { ClipNote } from '../../utils/types';

const ROOT_ID = 'clip-desk-notepad-root';
const NOTEPAD_OPEN_KEY = 'notepadPanelOpen';

const STYLES = `
:host { all: initial; }
*, *::before, *::after { box-sizing: border-box; }
.ct-wrap {
  font-family: "Segoe UI", system-ui, sans-serif;
  font-size: 13px;
  line-height: 1.4;
  color: #422006;
}
.ct-fab {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 2147483646;
  width: 52px;
  height: 52px;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  background: linear-gradient(145deg, #fbbf24, #f59e0b);
  color: #fff;
  font-size: 22px;
  box-shadow: 0 4px 16px rgba(0,0,0,.25);
  transition: transform .15s ease;
}
.ct-fab:hover { transform: scale(1.06); }
.ct-fab.ct-fab--hidden { display: none; }
.ct-panel {
  position: fixed;
  right: 16px;
  bottom: 80px;
  z-index: 2147483646;
  width: min(360px, calc(100vw - 32px));
  max-height: min(72vh, 560px);
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 12px 40px rgba(0,0,0,.28);
  border: 1px solid #d6b88a;
}
.ct-panel.ct-panel--hidden { display: none; }
.ct-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: linear-gradient(180deg, #fef3c7, #fde68a);
  border-bottom: 1px solid #e8c878;
  font-weight: 700;
  color: #78350f;
}
.ct-header span { flex: 1; }
.ct-header button {
  border: none;
  background: rgba(255,255,255,.5);
  width: 28px;
  height: 28px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  color: #78350f;
}
.ct-quick {
  padding: 10px 12px;
  background: #fffbeb;
  border-bottom: 1px dashed #e8c878;
}
.ct-quick textarea {
  width: 100%;
  min-height: 52px;
  padding: 8px;
  border: 1px solid #e8c878;
  border-radius: 8px;
  resize: vertical;
  font: inherit;
  color: #422006;
  background: #fff;
}
.ct-quick-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
.ct-quick-actions button {
  flex: 1;
  padding: 6px 10px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  background: #f59e0b;
  color: #fff;
}
.ct-quick-actions button.secondary {
  background: #fff;
  border: 1px solid #e8c878;
  color: #78350f;
}
.ct-board {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  background:
    radial-gradient(circle at 20% 30%, rgba(180,140,90,.08) 0%, transparent 50%),
    radial-gradient(circle at 80% 70%, rgba(180,140,90,.06) 0%, transparent 40%),
    #f5e6c8;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.ct-empty {
  text-align: center;
  color: #92400e;
  opacity: .75;
  padding: 24px 8px;
  font-size: 12px;
}
.ct-sticky {
  --bg: #fef9c3;
  padding: 12px 12px 8px;
  border-radius: 2px;
  background: var(--bg);
  box-shadow: 2px 3px 8px rgba(0,0,0,.12), inset 0 -2px 0 rgba(0,0,0,.04);
  position: relative;
}
.ct-sticky::before {
  content: "";
  position: absolute;
  top: -6px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 10px;
  background: rgba(255,255,255,.45);
  border-radius: 2px;
}
.ct-sticky-body {
  width: 100%;
  min-height: 64px;
  border: none;
  background: transparent;
  resize: vertical;
  font: inherit;
  color: #422006;
  line-height: 1.5;
  outline: none;
}
.ct-sticky-memo {
  width: 100%;
  margin-top: 6px;
  padding: 4px 0;
  border: none;
  border-top: 1px dashed rgba(66,32,6,.15);
  background: transparent;
  font-size: 11px;
  color: #78350f;
  outline: none;
}
.ct-sticky-memo::placeholder { color: #a16207; opacity: .6; }
.ct-sticky-foot {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  font-size: 10px;
  color: #92400e;
  flex-wrap: wrap;
}
.ct-sticky-foot a {
  color: #b45309;
  text-decoration: none;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ct-sticky-foot a:hover { text-decoration: underline; }
.ct-sticky-foot .spacer { flex: 1; }
.ct-sticky-foot button {
  border: none;
  background: transparent;
  color: #b91c1c;
  cursor: pointer;
  font-size: 11px;
  padding: 2px 4px;
}
.ct-toast {
  position: fixed;
  right: 20px;
  bottom: 84px;
  z-index: 2147483647;
  padding: 8px 14px;
  background: #422006;
  color: #fef9c3;
  border-radius: 8px;
  font-size: 12px;
  opacity: 0;
  transition: opacity .2s;
  pointer-events: none;
}
.ct-toast.ct-toast--show { opacity: 1; }
`;

export interface NotepadPanelApi {
  open: () => void;
  close: () => void;
  toggle: () => void;
  refresh: () => Promise<void>;
  showToast: (msg: string) => void;
  setFabVisible: (visible: boolean) => void;
}

export function createNotepadPanel(): NotepadPanelApi {
  const existing = (window as unknown as { __ctNotepad?: NotepadPanelApi }).__ctNotepad;
  if (document.getElementById(ROOT_ID) && existing) {
    return existing;
  }

  const host = document.createElement('div');
  host.id = ROOT_ID;
  const shadow = host.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent = STYLES;
  shadow.appendChild(style);

  const wrap = document.createElement('div');
  wrap.className = 'ct-wrap';
  wrap.innerHTML = `
    <button type="button" class="ct-fab" title="划词记事本">📝</button>
    <div class="ct-panel ct-panel--hidden">
      <div class="ct-header">
        <span>划词记事本</span>
        <button type="button" data-action="minimize" title="收起">−</button>
        <button type="button" data-action="close" title="关闭">×</button>
      </div>
      <div class="ct-quick">
        <textarea class="ct-draft" placeholder="写一条新便签，或划词后点「存入便签」…"></textarea>
        <div class="ct-quick-actions">
          <button type="button" data-action="add">+ 新建便签</button>
          <button type="button" class="secondary" data-action="clear-draft">清空</button>
        </div>
      </div>
      <div class="ct-board"></div>
    </div>
    <div class="ct-toast"></div>
  `;
  shadow.appendChild(wrap);
  document.documentElement.appendChild(host);

  const fab = wrap.querySelector('.ct-fab') as HTMLButtonElement;
  const panel = wrap.querySelector('.ct-panel') as HTMLDivElement;
  const board = wrap.querySelector('.ct-board') as HTMLDivElement;
  const draft = wrap.querySelector('.ct-draft') as HTMLTextAreaElement;
  const toastEl = wrap.querySelector('.ct-toast') as HTMLDivElement;

  const saveTimers = new Map<string, ReturnType<typeof setTimeout>>();

  function showToast(msg: string) {
    toastEl.textContent = msg;
    toastEl.classList.add('ct-toast--show');
    setTimeout(() => toastEl.classList.remove('ct-toast--show'), 1800);
  }

  async function setPanelOpen(open: boolean) {
    panel.classList.toggle('ct-panel--hidden', !open);
    await browser.storage.local.set({ [NOTEPAD_OPEN_KEY]: open });
  }

  function scheduleSave(id: string, patch: { text?: string; note?: string }) {
    const prev = saveTimers.get(id);
    if (prev) clearTimeout(prev);
    saveTimers.set(
      id,
      setTimeout(async () => {
        saveTimers.delete(id);
        await sendMessage({ type: 'UPDATE_CLIP', id, patch });
      }, 450),
    );
  }

  function renderSticky(note: ClipNote): HTMLElement {
    const el = document.createElement('article');
    el.className = 'ct-sticky';
    el.dataset.id = note.id;
    const bg = stickyBg(note);
    const rot = stickyRotation(note.id);
    el.style.setProperty('--bg', bg);
    el.style.transform = `rotate(${rot}deg)`;

    const body = document.createElement('textarea');
    body.className = 'ct-sticky-body';
    body.value = note.text;
    body.placeholder = '便签内容…';
    body.addEventListener('input', () => {
      scheduleSave(note.id, { text: body.value });
    });

    const memo = document.createElement('input');
    memo.className = 'ct-sticky-memo';
    memo.value = note.note ?? '';
    memo.placeholder = '备注…';
    memo.addEventListener('input', () => {
      scheduleSave(note.id, { note: memo.value });
    });

    const foot = document.createElement('footer');
    foot.className = 'ct-sticky-foot';
    if (note.pageUrl && !note.pageUrl.startsWith('about:')) {
      const link = document.createElement('a');
      link.href = note.pageUrl;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = note.pageTitle || '来源';
      link.title = note.pageUrl;
      foot.appendChild(link);
    }
    const time = document.createElement('span');
    time.textContent = formatClipTime(note.createdAt);
    foot.appendChild(time);
    const spacer = document.createElement('span');
    spacer.className = 'spacer';
    foot.appendChild(spacer);
    const del = document.createElement('button');
    del.type = 'button';
    del.textContent = '删除';
    del.addEventListener('click', async () => {
      if (!confirm('删除这条便签？')) return;
      await sendMessage({ type: 'DELETE_CLIP', id: note.id });
      await refresh();
    });
    foot.appendChild(del);

    el.append(body, memo, foot);
    return el;
  }

  async function refresh() {
    const clips = (await sendMessage<ClipNote[]>({ type: 'GET_CLIPS' })) ?? [];
    board.replaceChildren();
    if (clips.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ct-empty';
      empty.textContent = '还没有便签。划词后点「存入便签」，或上方新建一条。';
      board.appendChild(empty);
      return;
    }
    for (const clip of clips) {
      board.appendChild(renderSticky(clip));
    }
  }

  async function addDraft() {
    const text = draft.value.trim();
    await sendMessage({
      type: 'CREATE_CLIP',
      clip: {
        text,
        note: '',
        tags: [],
        pageTitle: document.title,
        pageUrl: location.href,
      },
    });
    draft.value = '';
    await refresh();
    showToast(text ? '已添加便签' : '已添加空白便签');
    setPanelOpen(true);
  }

  fab.addEventListener('click', () => {
    const hidden = panel.classList.contains('ct-panel--hidden');
    setPanelOpen(hidden);
    if (hidden) refresh();
  });

  wrap.querySelector('[data-action="close"]')?.addEventListener('click', () => setPanelOpen(false));
  wrap.querySelector('[data-action="minimize"]')?.addEventListener('click', () => setPanelOpen(false));
  wrap.querySelector('[data-action="add"]')?.addEventListener('click', () => addDraft());
  wrap.querySelector('[data-action="clear-draft"]')?.addEventListener('click', () => {
    draft.value = '';
  });

  browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.clips && !panel.classList.contains('ct-panel--hidden')) {
      refresh();
    }
  });

  browser.storage.local.get(NOTEPAD_OPEN_KEY).then((res) => {
    if (res[NOTEPAD_OPEN_KEY]) {
      panel.classList.remove('ct-panel--hidden');
      refresh();
    }
  });

  const api: NotepadPanelApi = {
    open: () => {
      setPanelOpen(true);
      refresh();
    },
    close: () => setPanelOpen(false),
    toggle: () => {
      const hidden = panel.classList.contains('ct-panel--hidden');
      if (hidden) api.open();
      else api.close();
    },
    refresh,
    showToast,
    setFabVisible: (visible: boolean) => {
      fab.classList.toggle('ct-fab--hidden', !visible);
    },
  };

  (window as unknown as { __ctNotepad: NotepadPanelApi }).__ctNotepad = api;
  return api;
}
