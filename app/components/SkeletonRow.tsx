import React from "react";
import { TableCell, TableRow } from "~/components/ui/table";
import { Skeleton } from "~/components/ui/skeleton";

// Define props for SkeletonRow
type SkeletonRowProps = {
  columns: number;
};

export const SkeletonRow: React.FC<SkeletonRowProps> = ({ columns }) => {
  return (
    <TableRow>
      {Array(columns)
        .fill(null)
        .map((_, index) => (
          <TableCell key={index}>
            <Skeleton className="h-4 w-full" />
          </TableCell>
        ))}
    </TableRow>
  );
};
