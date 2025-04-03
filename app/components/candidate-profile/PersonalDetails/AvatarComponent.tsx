import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { UserIcon } from "lucide-react";
import { cn } from "~/lib/utils";
import AvatarImage from "./AvatarImage";

interface AvatarComponentProps {
  avatar?: string; // Optional so you can easily handle missing images
  alt?: string;
  className?: string;
}

export default function AvatarComponent({
  avatar,
  alt = "User Avatar",
  className,
}: AvatarComponentProps) {
  return (
    <Avatar
      className={cn(
        "absolute -top-16 left-1/2 h-32 w-32 -translate-x-1/2 transform border-4",
        className,
      )}
    >
      {avatar ? <AvatarImage avatar={avatar} alt={alt} /> : null}
      <AvatarFallback className="bg-gray-200">
        <UserIcon className="h-12 w-12 text-gray-400" />
      </AvatarFallback>
    </Avatar>
  );
}
