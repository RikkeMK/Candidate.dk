import React from "react";
import { Link } from "react-router";

const Footer: React.FC = () => {
  return (
    <div className="w-full border-t-2 mt-10 dark:bg-slate-900 dark:text-secondary">
    <footer className=" max-w-2xl m-auto py-5 text-center">
      <div>
        <img
          src="/logos/logo-full.svg"
          alt="Candidate Logo"
          className="h-6 mb-4 mx-auto"
          />
      </div>
      <p className="text-sm text-gray-600 mb-4">
          This platform is <b>currently being built collaboratively by students</b> from the{" "}
          <b>
            <a
              href="https://www.eaaa.dk/videregaende-uddannelser/professionsbachelor-som-overbygning/webudvikling/"
              className="hover:underline "
            >
              PBA Web Development programme at Erhvervsakademi Aarhus
            </a>
          </b>
          , as part of their studies and their preparation for handling real-world projects at scale.
          Any feedback is very welcome at{" "}
          <a
            href="mailto:dob@eaaa.dk"
            className="hover:underline"
          >
            <b>dob@eaaa.dk</b>
          </a>
          .
        </p>
      <nav>
        <ul className="list-none p-0 flex justify-between gap-5 m-0">
          <li>
            <Link to="/" className="text-black no-underline">
              Home
            </Link>
          </li>
          <li>
            <Link to="/companies" className="text-black no-underline">
              Companies
            </Link>
          </li>
          <li>
            <Link to="/candidates" className="text-black no-underline">
              Candidates
            </Link>
          </li>
          <li>
            <Link to="/about" className="text-black no-underline">
              About
            </Link>
          </li>
          <li>-</li>
          <li>
            <Link to="/signup" className="text-black no-underline">
              Sign up
            </Link>
          </li>
          <li>
            <Link to="/signin" className="text-black no-underline">
              Sign in
            </Link>
          </li>
        </ul>
      </nav>
    </footer>
            </div>
  );
};

export default Footer;