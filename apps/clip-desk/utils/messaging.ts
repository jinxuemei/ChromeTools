import type { MessagePayload } from './types';

export function sendMessage<T>(payload: MessagePayload): Promise<T> {
  return browser.runtime.sendMessage(payload) as Promise<T>;
}
