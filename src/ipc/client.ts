import type { Unsubscribe } from './contracts';

export function togglePopover(): Promise<void> {
  return window.appApi.popover.toggle();
}

export function onPopoverWillShow(listener: () => void): Unsubscribe {
  return window.appApi.popover.onWillShow(listener);
}

export function onPopoverWillHide(listener: () => void): Unsubscribe {
  return window.appApi.popover.onWillHide(listener);
}
