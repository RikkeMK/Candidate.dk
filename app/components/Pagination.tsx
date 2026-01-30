import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/pagination";

// typescript usage
interface CustomPaginationProps {
  currentPage: number;
  pageCount: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function CustomPagination({
  currentPage,
  pageCount,
  totalItems,
  pageSize,
  onPageChange,
}: CustomPaginationProps) { // typescript usage
  return (
    <div>
      <Pagination className="mt-4">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={() => onPageChange(Math.max(0, currentPage - 1))}
              className={
                currentPage === 0 ? "pointer-events-none opacity-50" : ""
              }
            />
          </PaginationItem>

          {/* Generate page links based on the number of pages */}
          {Array.from({ length: Math.min(pageCount, 5) }).map((_, i) => (
            <PaginationItem key={i}>
              <PaginationLink
                onClick={() => onPageChange(i)}
                isActive={currentPage === i}
              >
                {i + 1}
              </PaginationLink>
            </PaginationItem>
          ))}

          {pageCount > 5 && (
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
          )}

          <PaginationItem>
            <PaginationNext
              onClick={() =>
                onPageChange(Math.min(pageCount - 1, currentPage + 1))
              }
              className={
                currentPage >= pageCount - 1
                  ? "pointer-events-none opacity-50"
                  : ""
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>

      {/* Showing pagination info */}
      <div className="mt-2 text-center text-sm">
        Showing {currentPage * pageSize + 1} to{" "}
        {Math.min((currentPage + 1) * pageSize, totalItems)} out of {totalItems}{" "}
        items
      </div>
    </div>
  );
}
