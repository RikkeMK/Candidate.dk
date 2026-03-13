import { NavLink } from "react-router";
import { useEffect, useState } from "react";
import NavContent from "./NavContent";
import NavContentMobile from "./NavContentMobile";
import type { UserData } from "~/services/auth.server";

export default function Navbar({ userData }: { userData: UserData | null }) {
  const [isShrunk, setShrunk] = useState(false);

  useEffect(() => {
    const SHRINK_AT = 110;
    const EXPAND_AT = 90;

    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;

      setShrunk((current) => {
        if (!current && scrollTop >= SHRINK_AT) {
          return true;
        }

        if (current && scrollTop <= EXPAND_AT) {
          return false;
        }

        return current;
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Common classes and styles based on navbar state
  const navbarClasses = isShrunk
    ? "sticky top-4 z-20 flex bg-none transition-[top, max-width] duration-200 max-w-3xl mx-auto rounded-full"
    : "sticky top-0 z-20 flex bg-accent transition-[top, max-width] duration-200 max-w-full mx-auto rounded-none";

  const containerClasses = isShrunk
    ? "bg-accent mx-4 flex h-12 max-w-3xl grow flex-row place-content-between items-center rounded-full border pl-4 pr-2 py-4 shadow-md sm:mx-auto transition-all duration-200"
    : "bg-accent mx-auto flex max-w-6xl grow flex-row place-content-between rounded-full pl-4 pr-2 py-4 transition-all duration-200";

  const logoClasses = isShrunk
    ? "h-4 transition-[height] duration-200 top-0 relative"
    : "h-6 transition-[height] duration-200 top-1 relative";

  return (
    <nav className={navbarClasses}>
      <div className={containerClasses}>
        <NavLink to="/" className={logoClasses}>
          <img src="/logos/logo-full.svg" alt="Logo" className="h-full" />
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
