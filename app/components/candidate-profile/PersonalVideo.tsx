import { Card, CardTitle } from "~/components/ui/card";
import { CirclePlus } from "lucide-react";
import EditButton from "~/components/EditButton";
import { Link } from "react-router";

interface PersonalVideoProps {
  editable?: boolean;
  video?: string | null;
}

export default function PersonalVideo({
  editable = false,
  video = null,
}: PersonalVideoProps) {
  return (
    <section className="flex w-full flex-col gap-4">
      {/* Header med redigeringsikon */}
      <div className="flex items-center justify-between text-lg font-bold">
        <h1>Personal video</h1>
        {editable && video && (
          <EditButton to="edit-video" title="Edit personal video" />
        )}
      </div>
      <Card className="flex aspect-video items-center justify-center overflow-hidden p-0">
        {video ? (
          <video controls className="h-full w-full object-cover">
            <source src={video} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : (
          editable && (
            <Link
              to="edit-video"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 p-1 text-black hover:text-gray-400"
            >
              <CirclePlus size={32} />
              <p>Add your video</p>
            </Link>
          )
        )}
      </Card>
    </section>
  );
}
