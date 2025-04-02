import { Card, CardContent, CardTitle } from "~/components/ui/card";
import { CirclePlus } from "lucide-react";
import EditButton from "~/components/EditButton";

interface PersonalVideoProps {
  editable?: boolean;
}

export default function PersonalVideo({
  editable = false,
}: PersonalVideoProps) {
  //const videoUrl = null;
  const videoUrl = "https://www.w3schools.com/html/mov_bbb.mp4";
  return (
    <>
      {/* Header med redigeringsikon */}
      <div className="mb-6 flex items-center justify-between text-lg font-bold">
        <CardTitle>Personal video</CardTitle>
        {editable && (
          <EditButton to="/edit/personal-video" title="Edit personal video" />
        )}
      </div>
      <Card className="flex aspect-video items-center justify-center overflow-hidden p-0">
        {videoUrl ? (
          <video controls className="h-full w-full object-cover">
            <source src={videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : (
          editable && (
            <div className="flex cursor-pointer gap-1 p-1 text-black hover:text-gray-400">
              <CirclePlus />
              <p>Add your video</p>
            </div>
          )
        )}
      </Card>
    </>
  );
}
