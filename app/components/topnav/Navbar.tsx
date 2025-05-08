import { NavLink } from "react-router";
import { useEffect, useState } from "react";
import NavContent from "./NavContent";
import NavContentMobile from "./NavContentMobile";
import type { UserData } from "~/services/auth.server";

export default function Navbar({ userData }: { userData: UserData | null }) {
  const [isShrunk, setShrunk] = useState(false);

  useEffect(() => {
    const handler = () => {
      setShrunk((isShrunk) => {
        if (
          !isShrunk &&
          (document.body.scrollTop > 40 ||
            document.documentElement.scrollTop > 40)
        ) {
          return true;
        }

        if (
          isShrunk &&
          document.body.scrollTop < 10 &&
          document.documentElement.scrollTop < 10
        ) {
          return false;
        }

        return isShrunk;
      });
    };

    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Common classes and styles based on navbar state
  const navbarClasses = isShrunk
    ? "navbar-in sticky top-2 z-20 flex h-0 flex-row overflow-y-visible bg-none"
    : "bg-accent navbar-out fixed top-0 z-20 flex w-full flex-row";

  const containerClasses = isShrunk
    ? "bg-accent mx-4 flex h-12 max-w-3xl grow flex-row place-content-between items-center rounded-full border p-2 shadow-md sm:mx-auto"
    : "bg-accent mx-auto flex max-w-6xl grow flex-row place-content-between rounded-full p-4";

  const logoClasses = isShrunk ? "ml-2 h-4" : "h-8";

  return (
    <nav className={navbarClasses}>
      <div className={containerClasses}>
        <NavLink to="/">
          <img src="/logos/logo-full.svg" alt="Logo" className={logoClasses} />
        </NavLink>
        <div className="hidden sm:block">
          <NavContent userData={userData}></NavContent>
        </div>
        <div className="sm:hidden">
          <NavContentMobile userData={userData}></NavContentMobile>
        </div>
      </div>
    </nav>
  );
}
