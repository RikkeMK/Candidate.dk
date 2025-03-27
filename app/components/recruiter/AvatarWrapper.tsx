import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

interface AvatarWrapperProps {
  children: ReactNode;
  edit?: boolean;
  className?: string;
}

export const AvatarWrapper = ({
  children,
  edit = false,
  className,
}: AvatarWrapperProps) => {
  return (
    <div
      className={cn(
        "group absolute -top-20 left-1/2 -translate-x-1/2 transform",
        className,
      )}
    >
      <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-secondary">
        {children}
      </div>
    </div>
  );
};
