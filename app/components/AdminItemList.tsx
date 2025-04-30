import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import DeleteItemForm from "./DeleteItemForm";
import EditItemForm from "./EditItemForm";
import { objectIdToString } from "~/lib/objectId";
import { useState } from "react";
import { CustomPagination } from "./Pagination";

export default function AdminItemList({
  list,
  location,
  title,
  maxLength,
}: {
  list: Array<any>;
  location: string;
  title: string;
  maxLength?: number;
}) {
  // Add pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10; // Items per page

  // Calculate pagination variables
  const pageCount = Math.ceil(list.length / pageSize);
  const paginatedItems = list.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize,
  );

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{title}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedItems.map((item) => (
            <TableRow
              // needed for correct ID handling
              key={objectIdToString(item._id)}
            >
              <TableCell className="flex flex-row place-content-between">
                {/* item.question can be used as fallback if title is not available */}
                <p>{item.title || item.question}</p>
                <div className="flex flex-row gap-2">
                  <EditItemForm
                    itemId={objectIdToString(item._id)}
                    location={location}
                    prev={item.title}
                  />
                  <DeleteItemForm
                    itemId={objectIdToString(item._id)}
                    location={location}
                    prev={item.title}
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {/* Only show pagination if we have more items than will fit on one page */}
      {list.length > pageSize && (
        <CustomPagination
          currentPage={currentPage}
          pageCount={pageCount}
          totalItems={list.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      )}
    </>
  );
}
