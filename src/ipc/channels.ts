export const IPC_CHANNELS = {
  popover: {
    toggle: 'popover:toggle',
    willShow: 'popover:willShow',
    willHide: 'popover:willHide',
  },
} as const;

type NestedValues<TValue> = TValue extends string
  ? TValue
  : TValue extends Record<string, infer Nested>
    ? NestedValues<Nested>
    : never;

export type IpcChannel = NestedValues<typeof IPC_CHANNELS>;
