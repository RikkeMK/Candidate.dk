import { NavLink } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { LogOut, Moon, Sun, User } from "lucide-react";
import { useEffect, useState } from "react";
import { cva } from "class-variance-authority";
import { cn } from "~/lib/utils";
import NavContent from "./NavContent";

export default function Navbar() {
  const [isShrunk, setShrunk] = useState(false);

  useEffect(() => {
    const handler = () => {
      setShrunk((isShrunk) => {
        if (
          !isShrunk &&
          (document.body.scrollTop > 200 ||
            document.documentElement.scrollTop > 200)
        ) {
          return true;
        }

        if (
          isShrunk &&
          document.body.scrollTop < 40 &&
          document.documentElement.scrollTop < 40
        ) {
          return false;
        }

        return isShrunk;
      });
    };

    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  if (isShrunk === true) {
    return (
      <nav className="sticky top-2 z-20 flex w-full flex-row bg-none transition-all duration-300">
        <div className="bg-accent mx-auto flex max-w-3xl grow flex-row place-content-between items-center rounded-md border p-2 shadow-md">
          <NavLink to="/">
            <img src="/logos/logo-full.svg" alt="" className="h-4" />
          </NavLink>
          <NavContent></NavContent>
        </div>
      </nav>
    );
  } else if (isShrunk === false) {
    return (
      <nav className="bg-accent sticky top-0 z-20 flex w-full flex-row transition-all duration-300">
        <div className="bg-accent mx-auto flex max-w-6xl grow flex-row place-content-between rounded-md p-4">
          <NavLink to="/">
            <img src="/logos/logo-full.svg" alt="" className="h-8" />
          </NavLink>
          <NavContent></NavContent>
        </div>
      </nav>
    );
  }
}
