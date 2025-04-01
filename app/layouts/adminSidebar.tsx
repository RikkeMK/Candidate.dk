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
    <div className="mx-auto flex h-svh max-w-7xl flex-row items-center justify-between p-4">
      <div className="mx-auto flex h-full w-full flex-row items-center justify-between gap-10 rounded-lg border-2 border-gray-200 p-4">
        <ul className="flex h-full flex-col gap-4">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive, isPending }) =>
                  isActive
                    ? "block w-full bg-gray-200 px-4 py-2 font-bold text-blue-500"
                    : isPending
                      ? "block w-full px-4 py-2 text-blue-300 hover:bg-gray-200"
                      : "block w-full px-4 py-2 text-black hover:bg-gray-200"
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

        <div className="flex h-full grow place-content-center overflow-y-scroll">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
