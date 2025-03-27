import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),

  // ADMIN PAGE
  layout("layouts/adminSidebar.tsx", [
    route("/admin", "routes/admin/admin.tsx"),
    route("/admin/candidates", "routes/admin/candidates.tsx"),
    route("/admin/admins", "routes/admin/admins.tsx"),
    route("/admin/recruiters", "routes/admin/recruiters.tsx"),
    route("/admin/companies", "routes/admin/companies.tsx"),
    route(
      "/admin/:listType/edit/:id",
      "routes/endpoints/admin/editListItem.tsx",
    ),
    route(
      "/admin/:listType/delete/:id",
      "routes/endpoints/admin/deleteListItem.tsx",
    ),
    route("/admin/skills", "routes/admin/skills.tsx"),
    route("/admin/programs", "routes/admin/programs.tsx"),
    route("/admin/prompts", "routes/admin/prompts.tsx"),
    route("/admin/competences", "routes/admin/competences.tsx"),
    route("/admin/educations", "routes/admin/educations.tsx"),
    route("/admin/posts", "routes/admin/posts.tsx"),
  ]),
] satisfies RouteConfig;
