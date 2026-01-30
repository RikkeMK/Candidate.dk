import { Link, Form, href } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import {
  DropdownMenuItem,
  DropdownMenuLabel,
} from "~/components/ui/dropdown-menu";
import { LogOut, User } from "lucide-react";
import { objectIdToString } from "~/lib/objectId";
import { Button } from "~/components/ui/button";
import type { UserData } from "~/services/auth.server";

// typescript usage
interface UserMenuProps {
  userData: UserData | null;
  isMobile?: boolean;
}

export default function UserMenu({
  userData,
  isMobile = false,
}: UserMenuProps) { // typescript usage
  // Return nothing if no user
  if (!userData || !userData._id) return null;

  let initials = "??";
  if (userData.firstName && userData.lastName) {
    initials = userData.firstName.charAt(0) + userData.lastName.charAt(0);
  }

  let profileLink;

  switch (userData.role) {
    case "admin":
      profileLink = { to: href("/admin"), label: "Admin dashboard" };
      break;
    case "candidate":
      profileLink = { to: href("/my-profile"), label: "Profile" };
      break;
    case "recruiter":
      profileLink = {
        to: href("/recruiter/:id", {
          id: objectIdToString(userData.recruiterId),
        }),
        label: "Profile",
      };
      break;
  }

  return (
    <>
      <DropdownMenuLabel className="flex flex-col place-content-center">
        {isMobile && (
          <Avatar className="mx-auto">
            <AvatarImage
              src={userData.avatar ?? undefined}
              alt={`Avatar for ${userData.firstName} ${userData.lastName}`}
            />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        )}
        <p className={`w-full text-center font-semibold`}>
          {userData.firstName + " " + userData.lastName}
        </p>
        <p className={`w-full text-center opacity-50`}>{userData.email}</p>
      </DropdownMenuLabel>

      {profileLink && (
        <Link to={profileLink.to}>
          <DropdownMenuItem className={isMobile ? "text-lg" : ""}>
            <User /> {profileLink.label}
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
