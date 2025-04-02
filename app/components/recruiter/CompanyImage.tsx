import { Avatar, AvatarImage, AvatarFallback } from "~/components/ui/avatar";
import { transformImage } from "../../utils/transformImage";

interface CompanyImageProps {
  companyImage: string;
}

export const CompanyImage = ({ companyImage }: CompanyImageProps) => {
  const transformedImageUrl =
    transformImage({
      imageUrl: companyImage,
    }) ?? "/assets/images/placeholder-user.png";

  const initials = "UI"; // User Image fallback

  return (
    <Avatar className="border-primary-500 h-full w-full border-2">
      <AvatarImage
        src={transformedImageUrl}
        alt="User avatar"
        className="object-cover"
      />
      <AvatarFallback className="text-sm">{initials}</AvatarFallback>
    </Avatar>
  );
};
