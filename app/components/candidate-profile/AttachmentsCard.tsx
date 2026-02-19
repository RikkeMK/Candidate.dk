import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { CircleArrowDown } from "lucide-react";
import { Separator } from "../ui/separator";
import EditButton from "../EditButton";
import type { AttachmentType } from "~/db/models/Candidate";

export default function AttachmentsCard({
  editable,
  attachments = [],
}: {
  editable?: boolean;
  attachments: AttachmentType[];
}) {
  return (
    <Card>
      <CardHeader className="mb-2 flex justify-between">
        <CardTitle>Attachments</CardTitle>
        {editable && (
          <EditButton to="edit-attachments" title="Edit attachments" />
        )}
      </CardHeader>

      <CardContent>
        {attachments.length > 0 ? (
          attachments.map((attachment, index) => (
            <div key={index}>
              <a
                href={attachment.file ?? undefined}
                download={attachment.file ?? undefined}
                className="flex items-center justify-between py-2"
              >
                <span className="text-sm">{attachment.title}</span>
                <CircleArrowDown className="h-4 w-4" />
              </a>
              {index < attachments.length - 1 && <Separator />}
            </div>
          ))
        ) : (
          <p className="text-gray-500">No attachments available.</p>
        )}
      </CardContent>
    </Card>
  );
}
