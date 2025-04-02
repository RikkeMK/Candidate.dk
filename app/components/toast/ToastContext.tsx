import { createContext, useContext } from "react";

type ToastContextType = {
  send: (message: string, variant: "positive" | "negative" | "default") => void;
  close: (id: string) => void;
};

export const ToastContext = createContext<ToastContextType | null>(null);
export const useToast = () => useContext(ToastContext);