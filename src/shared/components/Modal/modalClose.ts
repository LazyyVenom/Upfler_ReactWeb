import { createContext, useContext } from "react";

export const ModalCloseContext = createContext<(() => void) | null>(null);

export function useModalClose(fallback: () => void) {
  return useContext(ModalCloseContext) ?? fallback;
}
