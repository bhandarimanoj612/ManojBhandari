import { useSyncExternalStore } from "react";
import { scrollBridge } from "./scrollBridge";

// Subscribe a component to one value of the scroll bridge store.
export function useBridge(getter) {
  return useSyncExternalStore(scrollBridge.subscribe, getter, getter);
}
