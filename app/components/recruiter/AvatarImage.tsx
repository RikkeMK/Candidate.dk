import {
  Avatar,
  AvatarImage as ShadcnAvatarImage,
  AvatarFallback,
} from "~/components/ui/avatar";
import { transformImage } from "../../utils/transformImage";

interface AvatarImageProps {
  avatar?: string;
  className?: string;
}

export const AvatarImage = ({ avatar, className }: AvatarImageProps) => {
  const transformedImageUrl = avatar
    ? transformImage({
        imageUrl: avatar,
        transformString: "w_318,h_318,c_thumb,g_face,z_0.75",
      })
    : null;

  const initials = "CI"; // Company Image fallback

  return (
    <Avatar className="h-full w-full rounded-full border-2 border-white shadow-md">
      <ShadcnAvatarImage
        src={transformedImageUrl ?? undefined}
        alt="Company avatar"
        className="object-cover"
      />
      <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
    </Avatar>
  );
};
