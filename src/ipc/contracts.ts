export type Unsubscribe = () => void;

export interface PopoverApi {
  toggle: () => Promise<void>;
  onWillShow: (listener: () => void) => Unsubscribe;
  onWillHide: (listener: () => void) => Unsubscribe;
}

export interface RendererAppApi {
  popover: PopoverApi;
}
