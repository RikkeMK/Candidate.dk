import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import DeleteItemForm from "~/components/admin/DeleteItemForm";
import EditItemForm from "~/components/admin/ItemListEditForm";
import { objectIdToString } from "~/lib/objectId";
import { useState } from "react";
import { CustomPagination } from "~/components/Pagination";
import Paragraph from "../typography/Paragraph";

export default function AdminItemList({
  list,
  location,
  title,
}: { // typescript usage
  list: Array<any>;
  location: string;
  title: string;
}) {
  // Simple pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10; // Items per page

  // Sort the list alphabetically (A-Z)
  const sortedList = [...list].sort((a, b) => {
    const nameA = (a.title || a.question || "").toLowerCase();
    const nameB = (b.title || b.question || "").toLowerCase();
    return nameA.localeCompare(nameB);
  });

  // Get current page items
  const paginatedItems = sortedList.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize,
  );

  const pageCount = Math.ceil(sortedList.length / pageSize);

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow className="flex w-full">
            <TableHead className="flex-1 py-3 pl-4">{title}</TableHead>
            <TableHead className="w-24 py-3 text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedItems.map((item) => (
            <TableRow key={objectIdToString(item._id)} className="flex w-full">
              <TableCell className="flex-1 py-3">
                <Paragraph className="m-0">
                  {item.title || item.question}
                </Paragraph>
              </TableCell>
              <TableCell className="w-24 py-3 text-right">
                <div className="flex justify-end gap-2">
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
