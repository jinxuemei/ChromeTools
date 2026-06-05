import { sendMessage } from '../utils/messaging';
import type { ClipSettings } from '../utils/types';
import { createNotepadPanel } from './content/notepad-panel';

const TOOLBAR_ID = 'clip-desk-selection-toolbar';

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

function createToolbar(onSaveToNotepad: () => void): HTMLDivElement {
  const el = document.createElement('div');
  el.id = TOOLBAR_ID;
  el.innerHTML = `
    <button type="button" data-action="save" title="存入便签">存入便签</button>
    <button type="button" data-action="notepad" title="打开记事本">记事本</button>
    <button type="button" data-action="dismiss" title="关闭">×</button>
  `;
  Object.assign(el.style, {
    position: 'fixed',
    zIndex: '2147483646',
    display: 'none',
    gap: '4px',
    padding: '4px 6px',
    borderRadius: '8px',
    background: '#422006',
    color: '#fef9c3',
    fontSize: '12px',
    fontFamily: 'system-ui, sans-serif',
    boxShadow: '0 4px 12px rgba(0,0,0,.25)',
    alignItems: 'center',
  });
  el.querySelectorAll('button').forEach((btn) => {
    const action = btn.getAttribute('data-action');
    Object.assign((btn as HTMLButtonElement).style, {
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      padding: '4px 10px',
      fontSize: '12px',
      background:
        action === 'save'
          ? '#f59e0b'
          : action === 'notepad'
            ? '#fef3c7'
            : 'transparent',
      color: action === 'notepad' ? '#78350f' : '#fef9c3',
    });
  });
  document.documentElement.appendChild(el);
  return el;
}

function positionToolbar(toolbar: HTMLElement, rect: DOMRect): void {
  const top = Math.min(rect.bottom + 8, window.innerHeight - 40);
  const left = Math.min(rect.left, window.innerWidth - 200);
  toolbar.style.top = `${top + window.scrollY}px`;
  toolbar.style.left = `${left + window.scrollX}px`;
  toolbar.style.display = 'flex';
}

function hideToolbar(toolbar: HTMLElement): void {
  toolbar.style.display = 'none';
}

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  main() {
    if (isRestrictedPage()) return;

    const notepad = createNotepadPanel();
    let toolbar: HTMLDivElement | null = null;
    let lastSelection = '';

    const getSelectionText = () => window.getSelection()?.toString().trim() ?? '';

    async function saveSelectionToNotepad() {
      if (!lastSelection) return;
      await sendMessage({
        type: 'CREATE_CLIP',
        clip: {
          text: lastSelection,
          tags: [],
          pageTitle: document.title,
          pageUrl: location.href,
        },
      });
      hideToolbar(toolbar!);
      window.getSelection()?.removeAllRanges();
      await notepad.refresh();
      notepad.open();
      notepad.showToast('已存入便签');
    }

    async function applyNotepadFabSetting() {
      const settings = await sendMessage<ClipSettings>({ type: 'GET_SETTINGS' });
      notepad.setFabVisible(settings?.showNotepadFab !== false);
    }

    toolbar = createToolbar(() => saveSelectionToNotepad());

    document.addEventListener('mouseup', (e) => {
      if ((e.target as HTMLElement).closest(`#${TOOLBAR_ID}`)) return;

      setTimeout(() => {
        const text = getSelectionText();
        if (text.length < 2) {
          hideToolbar(toolbar!);
          return;
        }
        lastSelection = text;
        const sel = window.getSelection();
        if (!sel?.rangeCount) return;
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        positionToolbar(toolbar!, rect);
      }, 10);
    });

    document.addEventListener('mousedown', (e) => {
      if ((e.target as HTMLElement).closest(`#${TOOLBAR_ID}`)) return;
      const text = getSelectionText();
      if (!text) hideToolbar(toolbar!);
    });

    toolbar.addEventListener('click', async (e) => {
      const action = (e.target as HTMLElement).closest('button')?.getAttribute('data-action');
      if (action === 'dismiss') {
        hideToolbar(toolbar!);
        return;
      }
      if (action === 'save') {
        await saveSelectionToNotepad();
        return;
      }
      if (action === 'notepad') {
        hideToolbar(toolbar!);
        notepad.open();
      }
    });

    browser.runtime.onMessage.addListener((message: { type?: string }) => {
      if (message.type === 'NOTEPAD_OPEN') {
        notepad.open();
        return;
      }
      if (message.type === 'NOTEPAD_TOGGLE') {
        notepad.toggle();
      }
    });

    applyNotepadFabSetting();

    browser.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.settings) {
        applyNotepadFabSetting();
      }
    });
  },
});
