import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { UserIcon, PencilIcon } from "lucide-react";
import { cn } from "~/lib/utils";
import AvatarImage from "~/components/candidate-profile/PersonalDetails/AvatarImage";
import EditButton from "~/components/EditButton";

export default function AvatarComponent({
  avatar,
  firstName,
  lastName,
  alt = "User Avatar",
  className,
  editable = false,
  isOwner = false,
}: {
  editable?: boolean;
  firstName?: string;
  lastName?: string;
  avatar?: string | null;
  alt?: string;
  className?: string;
  isOwner?: boolean;
}) {
  return (
    <div className="group relative inline-block">
      <div className="relative">
        <Avatar
          className={cn(
            "absolute -top-16 left-1/2 h-32 w-32 -translate-x-1/2 transform border-4 border-white",
            className,
          )}
        >
          {avatar ? <AvatarImage avatar={avatar} alt={alt} /> : null}

          <AvatarFallback className="text-4xl">
            {`${firstName?.[0]}${lastName?.[0]}`}
          </AvatarFallback>
        </Avatar>

        {/* Edit button positioned at the top of the avatar */}
        {isOwner && (
          <div className="invisible absolute -top-4 left-1/2 z-30 -translate-x-1/2 transition-opacity group-hover:visible">
            <div className="hover:bg-gray hover:text-primary-600 rounded-full border border-gray-300 bg-gray-200 p-2 shadow-sm transition-colors group-hover:text-gray-500">
              <EditButton
                to="/my-profile/edit-avatarimage"
                title="Edit profile picture"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
