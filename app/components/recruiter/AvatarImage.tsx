import { transformImage } from "../../../../utils/transformImage";

/**
 * AvatarImage component for rendering the user's avatar image.
 *
 * @component
 * @param {Object} props - The component's props.
 * @param {string} props.avatar - The URL of the user's avatar.
 * @returns {JSX.Element} The AvatarImage component for displaying the user's avatar image.
 */

export const AvatarImage = ({ avatar }) => {
  return (
    <img
      className="aspect-square h-full w-full rounded-full object-cover border-2 border-white shadow-md"
      src={
        transformImage({
          imageUrl: avatar,
          transformString: "w_318,h_318,c_thumb,g_face,z_0.75",
        }) ?? "https://placehold.co/800x600?text=Add+Your+Company+Logo"
      }
      alt="Candidate avatar"
    />
  );
};
