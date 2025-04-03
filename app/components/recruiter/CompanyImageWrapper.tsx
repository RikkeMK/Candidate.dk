import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

interface CompanyImageWrapperProps {
  children: ReactNode;
  edit?: boolean;
  className?: string;
}

export const CompanyImageWrapper = ({
  children,
  edit = false,
  className,
}: CompanyImageWrapperProps) => {
  return (
    <div
      className={cn(
        "flex h-14 w-14 items-center justify-center object-contain",
        className,
      )}
    >
      <div className="relative flex aspect-square items-center justify-center">
        {children}
      </div>
    </div>
  );
};
