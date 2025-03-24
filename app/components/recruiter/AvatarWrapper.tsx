import type { ReactNode } from "react";

export const AvatarWrapper = ({
  children,
  edit = false,
}: {
  children: ReactNode;
  edit: boolean;
}) => {
  return (
    <div className="group absolute -top-20 left-1/2 -translate-x-1/2 transform">
      <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-secondary">
        {children}
      </div>
    </div>
  );
};
