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

    // SKILLS
    route("/admin/skills", "routes/admin/skills.tsx"),
    route("/admin/skills/delete/:id", "routes/endpoints/admin/deleteSkill.tsx"),
    route("/admin/skills/edit/:id", "routes/endpoints/admin/editSkill.tsx"),

    // PROGRAMS
    route("/admin/programs", "routes/admin/programs.tsx"),
    route(
      "/admin/programs/delete/:id",
      "routes/endpoints/admin/deleteProgram.tsx",
    ),
    route("/admin/programs/edit/:id", "routes/endpoints/admin/editProgram.tsx"),

    // PROMPTS
    route("/admin/prompts", "routes/admin/prompts.tsx"),
    route(
      "/admin/prompts/delete/:id",
      "routes/endpoints/admin/deletePrompt.tsx",
    ),
    route("/admin/prompts/edit/:id", "routes/endpoints/admin/editPrompt.tsx"),

    // COMPETENCES
    route("/admin/competences", "routes/admin/competences.tsx"),
    route(
      "/admin/competences/delete/:id",
      "routes/endpoints/admin/deleteCompetence.tsx",
    ),
    route(
      "/admin/competences/edit/:id",
      "routes/endpoints/admin/editCompetence.tsx",
    ),

    //EDUCATIONS
    route("/admin/educations", "routes/admin/educations.tsx"),
    route(
      "/admin/educations/delete/:id",
      "routes/endpoints/admin/deleteEducation.tsx",
    ),
    route(
      "/admin/educations/edit/:id",
      "routes/endpoints/admin/editEducation.tsx",
    ),
    route("/admin/posts", "routes/admin/posts.tsx"),
  ]),
] satisfies RouteConfig;
