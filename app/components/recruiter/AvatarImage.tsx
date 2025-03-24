import { transformImage } from "../../utils/transformImage";

interface AvatarImageProps {
  avatar?: string;
}

export const AvatarImage = ({ avatar }: AvatarImageProps) => {
  return (
    <img
      className="aspect-square h-full w-full rounded-full object-cover border-2 border-white shadow-md"
      src={
        transformImage({
          imageUrl: avatar ?? "",
          transformString: "w_318,h_318,c_thumb,g_face,z_0.75",
        }) ?? "https://placehold.co/800x600?text=Add+Your+Company+Logo"
      }
      alt="Candidate avatar"
    />
  );
};
