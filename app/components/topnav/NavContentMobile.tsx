import { NavLink } from "react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Menu } from "lucide-react";
import { links } from "./NavLinks";
import UserMenu, { AuthButtons } from "./UserMenu";
import type { UserData } from "~/services/auth.server";

// typescript usage
export default function NavContentMobile({
  userData,
}: {
  userData: UserData | null;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Menu className="text-blue -mb-2 h-8 w-8" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {userData?._id ? (
          <UserMenu userData={userData} isMobile={true} />
        ) : (
          <AuthButtons isMobile={true} />
        )}

        <DropdownMenuSeparator />

        {links.map((link) => (
          <NavLink to={link.link} key={link.title} className={"cursor-pointer"}>
            <DropdownMenuItem className="text-lg">
              {link.title}
            </DropdownMenuItem>
          </NavLink>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
