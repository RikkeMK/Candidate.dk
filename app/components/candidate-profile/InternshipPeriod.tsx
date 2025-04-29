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
          Searching for an internship for fall 2025
        </h2>
        {editable && (
          <EditButton to="edit-internship-period" title="Edit skills" />
        )}
      </div>

      <div className="my-2 text-sm">
        <p>
          Internship Period: {formatDate(start)} - {formatDate(end)}
        </p>
        <p>Full time: {fullTime ? "Yes" : "No"}</p>
        <p>Part time: {partTime ? "Yes" : "No"}</p>
      </div>
    </div>
  );
}
