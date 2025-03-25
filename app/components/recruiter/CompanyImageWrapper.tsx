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
        "h-14 w-14 flex justify-center items-center object-contain",
        className,
      )}
    >
      <div className="relative flex aspect-square items-center justify-center">
        {children}
      </div>
    </div>
  );
};
