import { AvatarImage as ShadcnAvatarImage } from "~/components/ui/avatar";

interface AvatarImageProps {
  avatar: string;
  alt?: string;
}

export default function AvatarImage({
  avatar,
  alt = "Avatar",
}: AvatarImageProps) {
  return <ShadcnAvatarImage src={avatar} alt={alt} className="object-cover"/>;

}
