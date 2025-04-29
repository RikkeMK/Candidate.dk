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
  // Sort the list alphabetically by title
  const sortedList = [...list].sort((a, b) => {
    const titleA = (a.title || "").toLowerCase();
    const titleB = (b.title || "").toLowerCase();
    return titleA.localeCompare(titleB);
  });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{title}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedList.map((item) => (
          <TableRow
            // needed for correct ID handling
            key={objectIdToString(item._id)}
          >
            <TableCell className="flex flex-row place-content-between">
              {/* item.question can be removed once db uses only the new format */}
              <p>{item.title || item.question}</p>
              <div className="flex flex-row gap-2">
                <EditItemForm
                  itemId={objectIdToString(item._id)}
                  location={location}
                  prev={item.title}
                  maxLength={maxLength}
                ></EditItemForm>
                <DeleteItemForm
                  itemId={objectIdToString(item._id)}
                  location={location}
                  prev={item.title}
                ></DeleteItemForm>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
