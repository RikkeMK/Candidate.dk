import { Link, NavLink } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  KeyRound,
  LogOut,
  Menu,
  Moon,
  Sun,
  User,
  UserPlus,
} from "lucide-react";
import { links } from "./NavLinks";

export default function NavContentMobile(userData: any) {
  const user = userData.userData;
  let initials = "??";
  if (user.firstName && user.lastName) {
    initials = user.firstName.charAt(0) + user.lastName.charAt(0);
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Menu className="text-blue -mb-2 h-8 w-8" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {user._id ? (
          <>
            <DropdownMenuItem className="flex flex-col">
              <Avatar className="mx-auto">
                <AvatarImage src={user.avatar} alt="@shadcn" />
                <AvatarFallback>{initials || "??"}</AvatarFallback>
              </Avatar>
              <p className="text-lg font-semibold">
                {user.firstName + " " + user.lastName}
              </p>
            </DropdownMenuItem>

            <DropdownMenuItem className="text-lg">
              <User /> <p>Profile</p>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-lg">
              <LogOut /> <p>Log out</p>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <Link to="/signup">
              <DropdownMenuItem className="text-lg">
                <UserPlus /> <p>Sign Up</p>
              </DropdownMenuItem>
            </Link>
            <Link to="/signin">
              <DropdownMenuItem className="text-lg">
                <KeyRound /> <p>Log In</p>
              </DropdownMenuItem>
            </Link>
          </>
        )}

        <DropdownMenuItem className="text-lg">
          <Sun /> <p>Toggle Dark / Light mode</p>
        </DropdownMenuItem>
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
