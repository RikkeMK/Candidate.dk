import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { CircleArrowDown } from "lucide-react";
import { Separator } from "../ui/separator";
import EditButton from "../EditButton";

interface Attachment {
  title: string;
  file: string;
}

export default function AttachmentCard({ editable }: { editable?: boolean }) {
  //dummydata to check the UI
  const attachments: Attachment[] = [
    { title: "CV", file: "cv.pdf" },
    { title: "Cover Letter", file: "cover-letter.pdf" },
    { title: "Portfolio", file: "portfolio.pdf" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Attachments</CardTitle>
        {editable && <EditButton to="edit-attachments" title="Edit skills" />}
      </CardHeader>

      <CardContent>
        {attachments.map((attachment, index) => (
          <div key={index}>
            <a
              href={attachment.file}
              download={attachment.file}
              className="flex items-center justify-between py-2"
            >
              <span className="text-sm">{attachment.title}</span>
              <CircleArrowDown className="h-4 w-4" />
            </a>
            {index < attachments.length && <Separator />}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
