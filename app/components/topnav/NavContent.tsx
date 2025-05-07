import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import NavLinks from "./NavLinks";
import UserMenu, { AuthButtons } from "./UserMenu";

export default function NavContent({ userData }: { userData: any }) {
  const user = userData || {};
  let initials = "??";
  if (user.firstName && user.lastName) {
    initials = user.firstName.charAt(0) + user.lastName.charAt(0);
  }

  return (
    <div className="mt-4 flex flex-col-reverse items-center gap-4 sm:mt-0 sm:flex-row">
      <NavLinks />

      {user._id ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Avatar>
              <AvatarImage
                src={user.avatar}
                alt={`Avatar for ${user.firstName} ${user.lastName}`}
              />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <UserMenu user={user} />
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
