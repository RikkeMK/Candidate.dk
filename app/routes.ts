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
    route("/admin/admins", "routes/admin/admins.tsx"),
    route("/admin/recruiters", "routes/admin/recruiters.tsx"),
    route("/admin/companies", "routes/admin/companies.tsx"),

    route("/admin/skills", "routes/admin/skills.tsx"),
    route("/admin/skills/delete/:id", "routes/endpoints/admin/deleteSkill.tsx"),
    route("/admin/skills/edit/:id", "routes/endpoints/admin/editSkill.tsx"),

    route("/admin/programs", "routes/admin/programs.tsx"),
    route(
      "/admin/programs/delete/:id",
      "routes/endpoints/admin/deleteProgram.tsx",
    ),
    route("/admin/programs/edit/:id", "routes/endpoints/admin/editProgram.tsx"),

    route("/admin/prompts", "routes/admin/prompts.tsx"),
    route("/admin/competences", "routes/admin/competences.tsx"),
    route("/admin/educations", "routes/admin/educations.tsx"),
    route("/admin/posts", "routes/admin/posts.tsx"),
  ]),
] satisfies RouteConfig;
