import { Link, Form } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import {
  DropdownMenuItem,
  DropdownMenuLabel,
} from "~/components/ui/dropdown-menu";
import { LogOut, User } from "lucide-react";
import { objectIdToString } from "~/lib/objectId";
import { Button } from "~/components/ui/button";

interface UserMenuProps {
  user: any;
  isMobile?: boolean;
}

export default function UserMenu({ user, isMobile = false }: UserMenuProps) {
  let initials = "??";
  if (user.firstName && user.lastName) {
    initials = user.firstName.charAt(0) + user.lastName.charAt(0);
  }

  // Return nothing if no user
  if (!user || !user._id) return null;

  return (
    <>
      <DropdownMenuLabel className="flex flex-col place-content-center">
        {isMobile && (
          <Avatar className="mx-auto">
            <AvatarImage
              src={user.avatar}
              alt={`Avatar for ${user.firstName} ${user.lastName}`}
            />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        )}
        <p
          className={`w-full text-center ${isMobile ? "text-lg" : ""} font-semibold`}
        >
          {user.firstName + " " + user.lastName}
        </p>
        <p
          className={`w-full text-center ${isMobile ? "text-lg" : ""} opacity-50`}
        >
          {user.email}
        </p>
      </DropdownMenuLabel>

      {user.role === "candidate" ? (
        <Link to="/my-profile">
          <DropdownMenuItem className={isMobile ? "text-lg" : ""}>
            <User /> <p>Profile</p>
          </DropdownMenuItem>
        </Link>
      ) : (
        <Link to={`/recruiter/${objectIdToString(user.recruiterId)}`}>
          <DropdownMenuItem className={isMobile ? "text-lg" : ""}>
            <User /> Profile
          </DropdownMenuItem>
        </Link>
      )}

      <Form method="post" action="/logout" reloadDocument>
        <DropdownMenuItem asChild className={isMobile ? "text-lg" : ""}>
          <button
            className={`flex w-full cursor-default items-center gap-2 ${
              isMobile
                ? "px-2 py-1.5 text-lg"
                : "rounded-sm px-2 py-1.5 text-sm"
            } outline-hidden`}
          >
            <LogOut /> Log out
          </button>
        </DropdownMenuItem>
      </Form>
    </>
  );
}

export function AuthButtons({ isMobile = false }) {
  return (
    <>
      <Link to="/signup">
        {isMobile ? (
          <DropdownMenuItem className="text-lg">Sign up</DropdownMenuItem>
        ) : (
          <Button size="sm" variant="outline">
            Sign up
          </Button>
        )}
      </Link>
      <Link to="/signin">
        {isMobile ? (
          <DropdownMenuItem className="text-lg">Log in</DropdownMenuItem>
        ) : (
          <Button size="sm">Log in</Button>
        )}
      </Link>
    </>
  );
}
