import { X } from "lucide-react";
import avatarLogo from "/logos/small-logo.svg";
import type { ReactNode, RefObject } from "react";

interface ChatShellProps {
  title: string;
  theme: {
    colors: {
      primary: string;
      secondary: string;
      accent: string;
      text: string;
      muted: string;
      border: string;
      hover: string;
    };
  };
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
  chatContainerRef: RefObject<HTMLDivElement | null>;
  avatar?: string;
}

export default function ChatShell({
  title,
  theme,
  onClose,
  children,
  footer,
  chatContainerRef,
  avatar = avatarLogo,
}: ChatShellProps) {
  return (
    <div
      className="animate-in fade-in zoom-in-95 fixed right-6 bottom-6 z-100 mx-auto flex max-h-11/12 min-h-10/12 w-5/6 max-w-lg origin-bottom-right flex-col rounded-xl border p-4 shadow-md transition-all duration-200 lg:p-6"
      style={{
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.border,
      }}
    >
      <div
        className="flex items-center justify-between border-b pb-2 lg:pb-4"
        style={{ borderColor: theme.colors.border }}
      >
        <div className="flex flex-1 items-center gap-1 lg:gap-2">
          <div
            className="flex h-6 w-6 items-center justify-center rounded-full lg:h-7 lg:w-7"
            style={{ backgroundColor: theme.colors.accent }}
          >
            <img
              src={avatar}
              alt="Avatar"
              className="h-4 w-4 rounded-full lg:h-5 lg:w-5"
            />
          </div>
          <h2
            className="font-medium italic lg:text-lg"
            style={{ color: theme.colors.text }}
          >
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer"
          aria-label="Close chat"
        >
          <X style={{ color: theme.colors.text }} />
        </button>
      </div>

      <div
        ref={chatContainerRef}
        className="no-scrollbar my-2 flex-1 space-y-2 overflow-y-auto lg:my-4"
      >
        {children}
      </div>

      {footer}
    </div>
  );
}
