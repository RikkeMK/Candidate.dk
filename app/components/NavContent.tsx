import { Link, Form } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { LogOut, Moon, Sun, User } from "lucide-react";
import NavLinks from "./NavLinks";
import { objectIdToString } from "~/lib/objectId";

export default function NavContent({ userData }: { userData: any }) {
  const user = userData;
  let initials = "??";
  if (user.firstName && user.lastName) {
    initials = user.firstName.charAt(0) + user.lastName.charAt(0);
  }
  return (
    <div className="mt-4 flex flex-col-reverse items-center gap-4 sm:mt-0 sm:flex-row">
      <NavLinks />
      {/* <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Light</DropdownMenuItem>
          <DropdownMenuItem>Dark</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu> */}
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
            <DropdownMenuLabel className="flex flex-col place-content-center">
              <p className="w-full text-center font-semibold">
                {user.firstName + " " + user.lastName}
              </p>
              <p className="w-full text-center opacity-50">{user.email}</p>
            </DropdownMenuLabel>
            {user.role === "candidate" ? (
              <Link to="/my-profile">
                <DropdownMenuItem>
                  <User /> <p>Profile</p>
                </DropdownMenuItem>
              </Link>
            ) : (
              <Link to={`/recruiter/${objectIdToString(user.recruiterId)}`}>
                <DropdownMenuItem>
                  <User /> <p>Profile</p>
                </DropdownMenuItem>
              </Link>
            )}
            <Form method="post" action="/logout" reloadDocument>
              <DropdownMenuItem asChild>
                <button className="flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden">
                  <LogOut /> <p>Log out</p>
                </button>
              </DropdownMenuItem>
            </Form>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <>
          <Link to="/signup">
            <Button className="gap-2 px-4 py-1" variant={"outline"}>
              <p>Sign up</p>
            </Button>
          </Link>
          <Link to="/signin">
            <Button className="gap-2 px-4 py-1">
              <p>Log in</p>
            </Button>
          </Link>
        </>
      )}
    </div>
  );
}
