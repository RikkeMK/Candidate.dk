// components/CoverImage.tsx
import { Camera } from "lucide-react";
import { Link } from "react-router";

interface CoverImageProps {
  src: string;
  alt?: string;
  isOwner?: boolean;
  editPath?: string;
}

export default function CoverImage({
  src,
  alt,
  isOwner = false,
  editPath = "",
}: CoverImageProps) {
  return (
    <div className="relative mt-14 aspect-21/9 max-h-80 w-full overflow-hidden sm:aspect-28/9">
      <img
        src={src}
        alt={alt || "Cover Image"}
        className="h-full w-full object-cover"
      />

      {isOwner && (
        <Link
          to={editPath}
          className="absolute top-1/2 left-1/2 z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 shadow-md transition-colors hover:bg-white/90"
          title="Edit cover image"
        >
          <Camera className="h-6 w-6 text-gray-700" />
        </Link>
      )}
    </div>
  );
}
