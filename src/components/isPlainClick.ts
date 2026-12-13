import type { MouseEvent } from 'react';

// True for an ordinary left click. Cmd/Ctrl/Shift/Alt-clicks and middle
// clicks return false so the browser can open the link in a new tab/window.
export function isPlainClick(e: MouseEvent): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}
