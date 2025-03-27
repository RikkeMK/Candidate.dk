import { cn } from "~/lib/utils";
import type { ReactNode } from "react";

interface MaxWidthProps {
  children: ReactNode;
  paddingY?: boolean;
  className?: string;
}

export const MaxWidth = ({
  children,
  paddingY = false,
  className,
}: MaxWidthProps) => {
  return (
    <div
      className={cn(
        "mx-auto max-w-screen-xl px-6",
        paddingY && "py-6",
        className,
      )}
    >
      {children}
    </div>
  );
};
