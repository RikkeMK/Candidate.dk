import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  layout("layouts/adminSidebar.tsx", [
    route("/admin", "routes/admin/admin.tsx"),
    route("/admin/candidates", "routes/admin/candidates.tsx"),
  ]),
] satisfies RouteConfig;
