import { NavLink } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { LogOut, Menu, Moon, Sun, User } from "lucide-react";
import { links } from "./NavLinks";

export default function NavContentMobile() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Menu className="text-blue -mb-2 h-8 w-8" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>
          <Avatar className="mx-auto">
            <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
        </DropdownMenuItem>

        <DropdownMenuItem>
          <User /> <p>Profile</p>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <LogOut /> <p>Log out</p>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Sun /> <p>Toggle Dark / Light mode</p>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {links.map((link) => (
          <NavLink to={link.link} key={link.title} className={"cursor-pointer"}>
            <DropdownMenuItem>{link.title}</DropdownMenuItem>
          </NavLink>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
