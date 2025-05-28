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
  BookA,
  Globe,
} from "lucide-react";
import { ScrollArea } from "~/components/ui/scroll-area";
import { requireAdmin } from "~/services/auth.server";
import type { Route } from "./+types/adminSidebar";

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
}

export default function Admin() {
  const navItems = [
    {
      icon: <LayoutDashboard size={20} />,
      to: "/admin/",
      label: "Admin dashboard",
    },

    { icon: <Users size={20} />, to: "/admin/candidates", label: "Candidates" },
    {
      icon: <Building size={20} />,
      to: "/admin/recruiters",
      label: "Recruiters",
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
    { icon: <Globe size={20} />, to: "/admin/languages", label: "Languages" },
    { icon: <FileText size={20} />, to: "/admin/posts", label: "Posts" },
  ];

  return (
    <div className="screen-height mx-auto flex max-w-7xl flex-col items-center justify-between p-4">
      <div className="mx-auto flex h-full w-full flex-col items-center justify-between gap-10 rounded-lg border-2 border-gray-200 p-4 sm:flex-row">
        <ul className="flex flex-row flex-wrap gap-0 pt-6 sm:h-full sm:flex-col sm:flex-nowrap sm:gap-2 lg:gap-4">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive, isPending }) =>
                  isActive
                    ? "text-blue bg-accent box-content block w-full rounded-md px-4 py-2 font-bold"
                    : isPending
                      ? "text-blue/50 box-content block w-full rounded-md px-4 py-2"
                      : "hover:text-blue hover:bg-accent box-content block w-full rounded-md px-4 py-2 text-black"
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

        <ScrollArea className="h-[500px] w-full sm:h-full">
          <Outlet />
        </ScrollArea>
      </div>
    </div>
  );
}

export { ErrorBoundary } from "~/root";
