import { ChangeCover } from "./ChangeCover";
import { transformImage } from "../../utils/transformImage";
import { cn } from "~/lib/utils";

interface CoverProps {
  imageUrl?: string;
  edit?: boolean;
  className?: string;
}

export const Cover = ({ imageUrl, edit = false, className }: CoverProps) => {
  const transformedImageUrl = imageUrl
    ? transformImage({
        imageUrl,
        transformString: "f_auto,q_auto,c_crop,w_iw,h_352",
      })
    : undefined;

  if (edit) {
    return (
      <div className={cn("group relative mt-14 h-[40vh]", className)}>
        {!imageUrl ? (
          <div className="flex h-full w-full items-center justify-center gap-3 bg-zinc-200 dark:bg-zinc-900">
            <div className="absolute inset-0 flex items-center justify-center opacity-100 transition-all hover:opacity-100">
              <ChangeCover to="edit/cover" title="Edit Cover" withBackground />
            </div>
          </div>
        ) : (
          <>
            <div className="absolute inset-0 z-10 flex items-center justify-center opacity-0 transition-all hover:opacity-100">
              <ChangeCover to="edit/cover" title="Edit Cover" withBackground />
            </div>
            <img
              className="absolute inset-0 block h-full w-full object-cover"
              src={transformedImageUrl}
              alt="Cover"
            />
          </>
        )}
      </div>
    );
  }

  return (
    <div className={cn("mt-14 h-[40vh]", className)}>
      {!imageUrl ? (
        <div className="h-full w-full bg-zinc-200 dark:bg-zinc-900" />
      ) : (
        <img
          className="block h-full w-full object-cover"
          src={transformedImageUrl}
          alt="Cover"
        />
      )}
    </div>
  );
};
