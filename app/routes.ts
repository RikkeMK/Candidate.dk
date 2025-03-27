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
    route("/admin/programs", "routes/admin/programs.tsx"),
    route("/admin/prompts", "routes/admin/prompts.tsx"),
    route("/admin/competences", "routes/admin/competences.tsx"),
    route("/admin/educations", "routes/admin/educations.tsx"),
    route("/admin/posts", "routes/admin/posts.tsx"),
  ]),
  route("/recruiter", "routes/recruiter/recruiter-profile.tsx"),
  route("/recruiter-profile", "routes/recruiter/recruiter-profile.tsx"),
  route("/recruiter-profile/edit", "routes/recruiter/profileEdit/recruiter-profile-edit.tsx"),

] satisfies RouteConfig;
