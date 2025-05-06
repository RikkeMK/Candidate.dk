import { Link, NavLink, Form } from "react-router";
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
import { objectIdToString } from "~/lib/objectId";

export default function NavContentMobile({ userData }: { userData: any }) {
  const user = userData;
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
            <DropdownMenuLabel className="flex flex-col place-content-center">
              <Avatar className="mx-auto">
                <AvatarImage
                  src={user.avatar}
                  alt={`Avatar for ${user.firstName} ${user.lastName}`}
                />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <p className="w-full text-center text-lg font-semibold">
                {user.firstName + " " + user.lastName}
              </p>
              <p className="w-full text-center text-lg opacity-50">
                {user.email}
              </p>
            </DropdownMenuLabel>
            {user.role === "candidate" ? (
              <Link to="/my-profile">
                <DropdownMenuItem className="text-lg">
                  <User /> <p>Profile</p>
                </DropdownMenuItem>
              </Link>
            ) : (
              <Link to={`/recruiter/${objectIdToString(user.recruiterId)}`}>
                <DropdownMenuItem className="text-lg">
                  <User /> <p>Profile</p>
                </DropdownMenuItem>
              </Link>
            )}
            <Form method="post" action="/logout" reloadDocument>
              <DropdownMenuItem asChild className="text-lg">
                <button className="flex w-full cursor-default items-center gap-2 px-2 py-1.5 text-lg outline-hidden">
                  <LogOut /> <p>Log out</p>
                </button>
              </DropdownMenuItem>
            </Form>
          </>
        ) : (
          <>
            <Link to="/signup">
              <DropdownMenuItem className="text-lg">
                <UserPlus /> <p>Sign up</p>
              </DropdownMenuItem>
            </Link>
            <Link to="/signin">
              <DropdownMenuItem className="text-lg">
                <KeyRound /> <p>Log in</p>
              </DropdownMenuItem>
            </Link>
          </>
        )}

        {/* <DropdownMenuItem className="text-lg">
          <Sun /> <p>Toggle Dark / Light mode</p>
        </DropdownMenuItem> */}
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
