// Custom dialog without focus trapping - ~/components/ui/chatbox-compatible-dialog.tsx
import { cn } from "~/lib/utils";
import { XIcon } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";

function ChatBoxCompatibleDialogContent({
  className,
  children,
  onPointerDownOutside,
  onInteractOutside,
  ...props
}: {
  className?: string;
  children: React.ReactNode;
  onPointerDownOutside?: (e: PointerEvent) => void;
  onInteractOutside?: (e: Event) => void;
} & React.HTMLAttributes<HTMLDivElement>) {
  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Find the close button and click it
        const closeButton = document.querySelector(
          "[data-dialog-close]",
        ) as HTMLButtonElement;
        closeButton?.click();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Handle outside clicks
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Element;
      const dialogContent = document.querySelector("[data-dialog-content]");
      const chatboxPortal = document.querySelector(
        '[data-chatbox-portal="true"]',
      );

      // Don't close if clicking inside dialog content or chatbox
      if (dialogContent?.contains(target) || chatboxPortal?.contains(target)) {
        return;
      }

      // Prevent default closing behavior
      if (onPointerDownOutside) {
        onPointerDownOutside(e);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [onPointerDownOutside]);

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Overlay */}
      <div className="animate-in fade-in-0 fixed inset-0 bg-black/50" />

      {/* Dialog Content */}
      <div
        data-dialog-content
        className={cn(
          "bg-background animate-in fade-in-0 zoom-in-95 fixed top-[50%] left-[50%] z-[10000] grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg",
          className,
        )}
        {...props}
      >
        {children}
        <button
          data-dialog-close
          className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 cursor-pointer rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          onClick={() => {
            // Navigate back (this will close the dialog)
            window.history.back();
          }}
        >
          <XIcon />
          <span className="sr-only">Close</span>
        </button>
      </div>
    </div>,
    document.body,
  );
}

export { ChatBoxCompatibleDialogContent };
