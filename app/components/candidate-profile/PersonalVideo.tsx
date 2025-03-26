import { Card, CardContent, CardTitle } from "~/components/ui/card";
import { PencilLine, CirclePlus } from "lucide-react";

export default function PersonalVideo() {
  //const videoUrl = null;
  const videoUrl = "https://www.w3schools.com/html/mov_bbb.mp4";
  return (
    <>
      {/* Header med redigeringsikon */}
      <div className="flex justify-between items-center font-bold text-lg mb-6">
        <CardTitle>Personal video</CardTitle>
        <PencilLine className="p-1 text-gray-400 fill-gray-400 hover:text-black hover:fill-black cursor-pointer" />
      </div>
      <Card className="flex justify-center items-center aspect-video overflow-hidden p-0">
        {videoUrl ? (
          <video controls className="w-full h-full object-cover">
            <source src={videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : (
          <div className="flex gap-1 p-1 hover:text-gray-400 text-black cursor-pointer">
            <CirclePlus />
            <p>Answer more get to know me questions</p>
          </div>
        )}
      </Card>
    </>
  );
}
