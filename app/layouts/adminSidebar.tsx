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
  LoaderCircle,
  LayoutDashboard,
} from "lucide-react";

export default function Admin() {
  const navItems = [
    {
      icon: <LayoutDashboard size={20} />,
      to: "/admin/",
      label: "Admin Dashboard",
    },

    { icon: <Users size={20} />, to: "/admin/candidates", label: "Candidates" },
    {
      icon: <UserCheck size={20} />,
      to: "/admin/recruiters",
      label: "Recruiters",
    },
    {
      icon: <Building size={20} />,
      to: "/admin/companies",
      label: "Companies",
    },
    { icon: <Shield size={20} />, to: "/admin/admins", label: "Admins" },
    { icon: <Wrench size={20} />, to: "/admin/skills", label: "Skills" },
    { icon: <ListIcon size={20} />, to: "/admin/programs", label: "Programs" },
    { icon: <Feather size={20} />, to: "/admin/prompts", label: "Prompts" },
    {
      icon: <Star size={20} />,
      to: "/admin/competences",
      label: "Competences",
    },
    { icon: <Book size={20} />, to: "/admin/educations", label: "Educations" },
    { icon: <FileText size={20} />, to: "/admin/posts", label: "Posts" },
  ];

  return (
    <div className="flex flex-row h-svh items-center justify-between mx-auto max-w-7xl p-4">
      <div className="flex flex-row w-full h-full items-center justify-between gap-10 border-2 rounded-lg border-gray-200 mx-auto p-4">
        <ul className="flex flex-col gap-4 h-full">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive, isPending }) =>
                  isActive
                    ? "block w-full py-2 px-4 bg-gray-200 text-blue-500 font-bold"
                    : isPending
                      ? "block w-full py-2 px-4 hover:bg-gray-200 text-blue-300"
                      : "block w-full py-2 px-4 hover:bg-gray-200 text-black"
                }
                end
              >
                {({ isPending }) => (
                  <div className="flex items-center gap-2">
                    {isPending ? (
                      <LoaderCircle className="animate-spin" />
                    ) : (
                      item.icon
                    )}
                    <span>{item.label}</span>
                  </div>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex grow place-content-center h-full overflow-y-scroll">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
