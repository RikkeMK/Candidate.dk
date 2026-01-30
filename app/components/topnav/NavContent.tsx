import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import NavLinks from "./NavLinks";
import UserMenu, { AuthButtons } from "./UserMenu";
import type { UserData } from "~/services/auth.server";

// typescript usage
export default function NavContent({
  userData,
}: {
  userData: UserData | null;
}) {
  let initials = "??";
  if (userData?.firstName && userData?.lastName) {
    initials = userData.firstName.charAt(0) + userData.lastName.charAt(0);
  }

  return (
    <div className="mt-4 flex flex-col-reverse items-center gap-4 sm:mt-0 sm:flex-row">
      <NavLinks />

      {userData?._id ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Avatar>
              <AvatarImage
                src={userData?.avatar ?? undefined}
                alt={`Avatar for ${userData?.firstName} ${userData?.lastName}`}
              />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <UserMenu userData={userData} />
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <div className="flex items-center gap-2">
          <AuthButtons />
        </div>
      )}
    </div>
  );
}
