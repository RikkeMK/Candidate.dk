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

export default function NavContentMobile({ userData }: { userData: any }) {
  const user = userData || {};

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Menu className="text-blue -mb-2 h-8 w-8" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {user._id ? (
          <UserMenu user={user} isMobile={true} />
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
