export const IPC_CHANNELS = {
  popover: {
    toggle: 'popover:toggle',
    willShow: 'popover:willShow',
    willHide: 'popover:willHide',
    hideComplete: 'popover:hideComplete',
  },
  timer: {
    state: 'timer:state',
    start: 'timer:start',
    pause: 'timer:pause',
    reset: 'timer:reset',
    complete: 'timer:complete',
  },
} as const;

type NestedValues<TValue> = TValue extends string
  ? TValue
  : TValue extends Record<string, infer Nested>
    ? NestedValues<Nested>
    : never;

export type IpcChannel = NestedValues<typeof IPC_CHANNELS>;
