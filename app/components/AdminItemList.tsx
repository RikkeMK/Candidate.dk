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
import { toast } from "sonner";

export default function AdminItemList({
  list,
  location,
  title,
  disableCapitalize = false,
  maxLength,
}: {
  list: Array<any>;
  location: string;
  title: string;
  disableCapitalize?: boolean;
  maxLength?: number;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{title}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {list.map((item) => (
          <TableRow
            // needed for correct ID handling
            key={objectIdToString(item._id)}
          >
            <TableCell className="flex flex-row place-content-between">
              {/* item.question can be removed once db uses only the new format */}
              <p className={disableCapitalize ? "" : "capitalize"}>
                {item.title || item.question}
              </p>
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
