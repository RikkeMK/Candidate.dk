import { useState, useEffect, useMemo, useRef } from "react";
import { ToastContext } from "./ToastContext";
import { TOAST_DURATION } from "~/utils/constants";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/lib/utils";

// set up class/style variants for the toast messages
const toastVariants = cva(
  "max-w-full toast-slide md:max-w-lg rounded-sm mx-auto flex flex-row gap-4 border-2 shadow-md py-1 px-2 md:w-lg place-content-between",
  {
    variants: {
      variant: {
        default: "border-blue/25 bg-card",
        positive: "border-green/25 text-green bg-green-background",
        negative:
          "border-destructive/25 text-destructive bg-destructive-background",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function useTimemout(callback: VoidFunction) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // set the timer for when the toast message disappears
  // configured in the constants.ts file
  useEffect(() => {
    const functionId = setTimeout(
      () => savedCallback.current(),
      TOAST_DURATION,
    );
    return () => clearTimeout(functionId);
  }, []);
}

export default function ToastMessage({
  message,
  variant,
  className,
  close,
}: {
  message: string;
  variant: "positive" | "negative" | "default"; // must match variants
  className?: string;
  close: VoidFunction;
}) {
  // send the close function to only the individual message once the timer has expired
  useTimemout(() => {
    close();
  });
  return (
    <div className={cn(toastVariants({ variant, className }))}>
      <p className="text-md">{message}</p>
      <button onClick={close} className="text-xl h-full text-foreground">
        ✕
      </button>
    </div>
  );
}

type ToastType = {
  id: string;
  message: string;
  variant: "positive" | "negative" | "default"; // must match variants
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastType[]>([]);

  function sendToast(
    message: string,
    variant: "positive" | "negative" | "default",
  ) {
    const newToast = {
      id: Date.now().toString(), // use date to make each message ID unique
      message: message,
      variant: variant,
    };
    setToasts((toasts) => [...toasts, newToast]);
  }

  function closeToast(id: string) {
    // remove the message with that ID from the array
    setToasts((prev) => prev.filter((toast: ToastType) => toast.id !== id));
  }

  const contextValue = useMemo(
    () => ({
      send: sendToast,
      close: closeToast,
    }),
    [],
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className="fixed top-4 z-50 flex flex-col-reverse gap-4 w-full">
        {toasts &&
          toasts.map((toast) => {
            return (
              <ToastMessage
                key={toast.id}
                message={toast.message}
                variant={toast.variant}
                close={() => closeToast(toast.id)}
              ></ToastMessage>
            );
          })}
      </div>
    </ToastContext.Provider>
  );
}
