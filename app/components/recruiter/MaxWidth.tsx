import clsx from "clsx";
import type { ReactNode } from "react";

interface MaxWidthProps {
  children: ReactNode;
  paddingY?: boolean;
}

export const MaxWidth = ({ children, paddingY }: MaxWidthProps) => {
  return (
    <div className={clsx("mx-auto max-w-screen-xl px-6", paddingY && "py-6")}>
      {children}
    </div>
  );
};
