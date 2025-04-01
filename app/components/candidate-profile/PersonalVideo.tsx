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
      <div className="flex justify-between items-center font-bold text-lg mb-6">
        <CardTitle>Personal video</CardTitle>
        {editable && (
          <EditButton to="/edit/personal-video" title="Edit personal video" />
        )}
      </div>
      <Card className="flex justify-center items-center aspect-video overflow-hidden p-0">
        {videoUrl ? (
          <video controls className="w-full h-full object-cover">
            <source src={videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : (
          editable && (
            <div className="flex gap-1 p-1 hover:text-gray-400 text-black cursor-pointer">
              <CirclePlus />
              <p>Add your video</p>
            </div>
          )
        )}
      </Card>
    </>
  );
}
