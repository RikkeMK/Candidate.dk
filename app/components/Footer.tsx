import React from "react";
import { Link } from "react-router";

const Footer: React.FC = () => {
  return (
    <div className="dark:text-secondary mt-10 w-full border-t-2 dark:bg-slate-900">
      <footer className="m-auto max-w-2xl py-5 text-center">
        <div>
          <img
            src="/logos/logo-full.svg"
            alt="Candidate Logo"
            className="mx-auto mb-4 h-6"
          />
        </div>
        <p className="mb-4 text-sm text-gray-600">
          This platform is{" "}
          <b>currently being built collaboratively by students</b> from the{" "}
          <b>
            <a
              href="https://www.eaaa.dk/videregaende-uddannelser/professionsbachelor-som-overbygning/webudvikling/"
              className="hover:underline"
            >
              PBA Web Development programme at Erhvervsakademi Aarhus
            </a>
          </b>
          , as part of their studies and their preparation for handling
          real-world projects at scale. Any feedback is very welcome at{" "}
          <a href="mailto:dob@eaaa.dk" className="hover:underline">
            <b>dob@eaaa.dk</b>
          </a>
          .
        </p>
        <nav>
          <ul className="m-0 flex list-none justify-between gap-5 p-0">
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
