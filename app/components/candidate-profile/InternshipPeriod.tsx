import { Link } from "react-router";
import EditButton from "../EditButton";
import { CirclePlus } from "lucide-react";

export default function InternshipPeriod({
  fullTime,
  partTime,
  start,
  end,
  editable = false,
}: {
  fullTime?: boolean;
  partTime?: boolean;
  start?: string | Date | null;
  end?: string | Date | null;
  editable?: boolean;
}) {
  const formatDate = (date?: string | Date | null): string => {
    if (!date) return "Present";
    return new Date(date).toLocaleDateString("en-GB");
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">
          {start || end ? (
            <>
              Searching for an internship for{" "}
              {start
                ? new Date(start).getMonth() >= 6
                  ? `fall ${new Date(start).getFullYear()}`
                  : `spring ${new Date(start).getFullYear()}`
                : "an upcoming term"}
            </>
          ) : fullTime || partTime ? (
            "Searching for a job"
          ) : (
            "Not searching for an internship or job"
          )}
        </h2>
        {editable && (
          <EditButton
            to="edit-internship-period"
            title="Edit Internship period"
          />
        )}
      </div>

      <div className="my-2 text-sm">
        {(start || end) && (
          <p>
            <span className="font-medium">Internship period: </span>
            {formatDate(start)} - {formatDate(end)}
          </p>
        )}

        {(fullTime || partTime) && (
          <p>
            <span className="font-medium">
              {start || end ? "Also looking for: " : "Looking for: "}
            </span>
            {fullTime && "full time job"}
            {fullTime && partTime && ", "}
            {partTime && "part time job"}
          </p>
        )}

        {editable && !(fullTime || partTime || start || end) && (
          <Link
            to="edit-internship-period"
            className="mt-2 flex items-center gap-2 text-gray-400 hover:text-black"
            preventScrollReset
          >
            <CirclePlus />
            <p className="text-sm font-medium">
              Choose internship period or full/part-time.
            </p>
          </Link>
        )}
      </div>
    </div>
  );
}
