import EditButton from "../EditButton";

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
          Searching for an internship for{" "}
          {start
            ? new Date(start).getMonth() >= 6
              ? `fall ${new Date(start).getFullYear()}`
              : `spring ${new Date(start).getFullYear()}`
            : "an upcoming term"}
        </h2>
        {editable && (
          <EditButton
            to="edit-internship-period"
            title="Edit Internship period"
          />
        )}
      </div>

      <div className="my-2 text-sm">
        <p>
          <span className="font-medium">Internship Period: </span>
          {formatDate(start)} - {formatDate(end)}
        </p>
        {(fullTime || partTime) && (
          <p>
            <span className="font-medium">Also looking for: </span>{" "}
            {fullTime && "full time job"}
            {fullTime && partTime && ", "}
            {partTime && "part time job"}
          </p>
        )}
      </div>
    </div>
  );
}
