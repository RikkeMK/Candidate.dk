import { NavLink, Outlet } from "react-router";

export default function Admin() {
  return (
    <div className="flex flex-row border-1 border-red-500 mx-auto max-w-6xl">
      <h1>Sidebar</h1>
      <ul>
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
      <div>
        <Outlet />
      </div>
    </div>
  );
}
