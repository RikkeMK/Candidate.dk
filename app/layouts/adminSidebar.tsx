import { NavLink, Outlet } from "react-router";
import {
  Users,
  UserCheck,
  Building,
  Shield,
  Wrench,
  List as ListIcon,
  Feather,
  Star,
  Book,
  FileText,
} from "lucide-react";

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
                  ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                  : isPending
                    ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                    : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
              }
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>Candidates</span>
              </div>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/recruiters"
              className={({ isActive, isPending }) =>
                isActive
                  ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                  : isPending
                    ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                    : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
              }
            >
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                <span>Recruiters</span>
              </div>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/companies"
              className={({ isActive, isPending }) =>
                isActive
                  ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                  : isPending
                    ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                    : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
              }
            >
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4" />
                <span>Companies</span>
              </div>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/admins"
              className={({ isActive, isPending }) =>
                isActive
                  ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                  : isPending
                    ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                    : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
              }
            >
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Admins</span>
              </div>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/skills"
              className={({ isActive, isPending }) =>
                isActive
                  ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                  : isPending
                    ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                    : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
              }
            >
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4" />
                <span>Skills</span>
              </div>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/programs"
              className={({ isActive, isPending }) =>
                isActive
                  ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                  : isPending
                    ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                    : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
              }
            >
              <div className="flex items-center gap-2">
                <ListIcon className="w-4 h-4" />
                <span>Programs</span>
              </div>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/prompts"
              className={({ isActive, isPending }) =>
                isActive
                  ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                  : isPending
                    ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                    : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
              }
            >
              <div className="flex items-center gap-2">
                <Feather className="w-4 h-4" />
                <span>Prompts</span>
              </div>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/competences"
              className={({ isActive, isPending }) =>
                isActive
                  ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                  : isPending
                    ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                    : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
              }
            >
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4" />
                <span>Personal Competences</span>
              </div>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/educations"
              className={({ isActive, isPending }) =>
                isActive
                  ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                  : isPending
                    ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                    : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
              }
            >
              <div className="flex items-center gap-2">
                <Book className="w-4 h-4" />
                <span>Educations</span>
              </div>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/posts"
              className={({ isActive, isPending }) =>
                isActive
                  ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                  : isPending
                    ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                    : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
              }
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span>Posts</span>
              </div>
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
