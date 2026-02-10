import { Link } from "react-router";

interface UserData {
  _id: string;
  email: string;
  name: string;
  role: "admin" | "recruiter" | "candidate";
}

export default function Footer({ userData }: { userData: UserData | null }) {
  return (
    <div className="mt-10 w-full border-t-2">
      <footer className="m-auto max-w-2xl py-5 text-center">
        <div>
          <img
            src="/logos/logo-full.svg"
            alt="Candidate Logo"
            className="mx-auto mb-2 h-6"
          />
        </div>
        <p className="text-foreground/75 mb-4 p-2 text-sm">
          This platform is currently being built collaboratively by students
          from the{" "}
          <b>
            <a
              href="https://www.eaaa.dk/videregaende-uddannelser/professionsbachelor-som-overbygning/webudvikling/"
              className="hover:text-foreground hover:underline"
            >
              PBA Web Development programme at Erhvervsakademi Aarhus
            </a>
          </b>
          , as part of their studies and their preparation for handling
          real-world projects at scale. Any feedback is very welcome at{" "}
          <a
            href="mailto:contact@candidate.dk"
            className="hover:text-foreground hover:underline"
          >
            <b>contact@candidate.dk</b>
          </a>
          .
        </p>
        <nav>
          <ul className="m-0 flex list-none flex-col justify-between gap-3 p-2 sm:flex-row sm:gap-4">
            <li>
              <Link to="/" className="hover:text-blue no-underline">
                Home
              </Link>
            </li>
            <li>
              <Link to="/companies" className="hover:text-blue no-underline">
                Companies
              </Link>
            </li>
            <li>
              <Link to="/candidates" className="hover:text-blue no-underline">
                Candidates
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-blue no-underline">
                About
              </Link>
            </li>

            {!userData && (
              <>
                <li>
                  <Link to="/signup" className="hover:text-blue no-underline">
                    Sign up
                  </Link>
                </li>
                <li>
                  <Link to="/signin" className="hover:text-blue no-underline">
                    Sign in
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>
      </footer>
    </div>
  );
}
