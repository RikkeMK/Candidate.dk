import { NavLink } from "react-router";
import { useEffect, useState } from "react";
import NavContent from "./NavContent";
import NavContentMobile from "./NavContentMobile";

export default function Navbar({ userData }: { userData?: any }) {
  const [isShrunk, setShrunk] = useState(false);
  const user = userData;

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
          document.body.scrollTop < 100 &&
          document.documentElement.scrollTop < 100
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
      <nav className="sticky top-2 z-20 flex flex-row bg-none transition-all duration-300">
        <div className="bg-accent mx-4 flex max-w-3xl grow flex-row place-content-between items-center rounded-full border p-2 shadow-md sm:mx-auto">
          <NavLink to="/">
            <img src="/logos/logo-full.svg" alt="" className="ml-2 h-4" />
          </NavLink>
          <div className="hidden sm:block">
            <NavContent userData={user}></NavContent>
          </div>
          <div className="sm:hidden">
            <NavContentMobile userData={user}></NavContentMobile>
          </div>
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
          <div className="hidden sm:block">
            <NavContent userData={user}></NavContent>
          </div>
          <div className="sm:hidden">
            <NavContentMobile userData={user}></NavContentMobile>
          </div>
        </div>
      </nav>
    );
  }
}
