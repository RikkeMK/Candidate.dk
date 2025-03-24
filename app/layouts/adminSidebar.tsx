import { NavLink, Outlet } from "react-router";
import { Skeleton } from "~/components/ui/skeleton";

export default function Admin() {
  return (
    <div className="flex flex-row h-svh items-center justify-between mx-auto max-w-7xl p-4">
      <div className="flex flex-row w-full h-full items-center justify-between gap-10 border-2 rounded-lg border-gray-200 mx-auto p-4">
        <ul className="flex flex-col gap-4 h-full">
          <li>
            <NavLink
              to="/admin/candidates"
              className={({ isActive, isPending }) =>
                isActive
                  ? "text-blue-500 font-bold"
                  : isPending
                    ? "text-blue-300"
                    : "text-blue-700"
              }
            >
              Candidates
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/recruiters"
              className={({ isActive, isPending }) =>
                isActive
                  ? "text-blue-500 font-bold"
                  : isPending
                    ? "text-blue-300"
                    : "text-blue-700"
              }
            >
              Recruiters
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/companies"
              className={({ isActive, isPending }) =>
                isActive
                  ? "text-blue-500 font-bold"
                  : isPending
                    ? "text-blue-300"
                    : "text-blue-700"
              }
            >
              Companies
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/admins"
              className={({ isActive, isPending }) =>
                isActive
                  ? "text-blue-500 font-bold"
                  : isPending
                    ? "text-blue-300"
                    : "text-blue-700"
              }
            >
              Admins
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/skills"
              className={({ isActive, isPending }) =>
                isActive
                  ? "text-blue-500 font-bold"
                  : isPending
                    ? "text-blue-300"
                    : "text-blue-700"
              }
            >
              Skills
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/programs"
              className={({ isActive, isPending }) =>
                isActive
                  ? "text-blue-500 font-bold"
                  : isPending
                    ? "text-blue-300"
                    : "text-blue-700"
              }
            >
              Programs
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/prompts"
              className={({ isActive, isPending }) =>
                isActive
                  ? "text-blue-500 font-bold"
                  : isPending
                    ? "text-blue-300"
                    : "text-blue-700"
              }
            >
              Prompts
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/competences"
              className={({ isActive, isPending }) =>
                isActive
                  ? "text-blue-500 font-bold"
                  : isPending
                    ? "text-blue-300"
                    : "text-blue-700"
              }
            >
              Personal Competences
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/educations"
              className={({ isActive, isPending }) =>
                isActive
                  ? "text-blue-500 font-bold"
                  : isPending
                    ? "text-blue-300"
                    : "text-blue-700"
              }
            >
              Educations
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/posts"
              className={({ isActive, isPending }) =>
                isActive
                  ? "text-blue-500 font-bold"
                  : isPending
                    ? "text-blue-300"
                    : "text-blue-700"
              }
            >
              Posts
            </NavLink>
          </li>
        </ul>
        <div className="flex grow place-content-center h-full overflow-y-scroll">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
