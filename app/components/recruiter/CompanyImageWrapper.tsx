import type { ReactNode } from "react";

export const CompanyImageWrapper = ({
  children,
  edit = false,
}: {
  children: ReactNode;
  edit: boolean;
}) => {
  return (
    <div className="h-14 w-14 flex justify-center items-center object-contain">
      <div className="relative flex aspect-square items-center justify-center">
        {children}
      </div>
    </div>
  );
};
