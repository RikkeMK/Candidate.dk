import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  layout("layouts/appLayout.tsx", [
    route("graphs", "routes/graphsTest.tsx"),
    index("routes/home.tsx"),
    route("/candidates/:id", "routes/candidate/candidate.tsx"),
    route("/recruiter/:id", "routes/recruiter/recruiter-profile.tsx", [
      route("edit", "routes/recruiter/edit/edit-recruiter.tsx"),
      route("edit/avatar", "routes/recruiter/edit/edit-avatar.tsx"),
      route("edit/cover", "routes/recruiter/edit/edit-cover.tsx"),
      route("edit/jobtype", "routes/recruiter/edit/edit-jobtype.tsx"),
      route(
        "edit/contactperson",
        "routes/recruiter/edit/edit-contactperson.tsx",
      ),
      route("matchagents", "routes/recruiter/matchagents.tsx"),
      route("create-matchagent", "routes/recruiter/create-matchagent.tsx"),
      route(
        "edit-matchagent/:matchAgentId",
        "routes/recruiter/edit-matchagent.tsx",
      ),
    ]),
    route("companies", "routes/companies/index.tsx"),
    route("about", "routes/about.tsx"),
    route("recruiter-chat", "routes/recruiter/chat.tsx"),
    route("/profile-snapshot", "routes/endpoints/admin/profile-snapshot.tsx"),
    route("/view-snapshot", "routes/endpoints/admin/view-snapshot.tsx"),
    route("/profile-snapshot", "routes/profile-snapshot.tsx"),
    route("/log-search-terms", "routes/admin/log-search-terms.ts"),
  ]),
  layout("layouts/authLayout.tsx", [
    route("/auth/google/callback", "routes/auth/google-callback.ts"),
    route("/auth/google", "routes/auth/google.ts"),
    route("/auth/linkedin/callback", "routes/auth/linkedin-callback.ts"),
    route("/auth/linkedin", "routes/auth/linkedin.ts"),
    route("/signin", "routes/signin.tsx"),
    route("/signup", "routes/signup.tsx"),
    route("/forgot-password", "routes/forgot-password.tsx"),
    route("/reset-password/:token", "routes/reset-password.tsx"),
  ]),
  route("/logout", "routes/logout.tsx"),
  layout("layouts/onboardingLayout.tsx", [
    route("onboarding/role", "routes/onboarding/role.tsx"),
    route("onboarding/recruiter-info", "routes/onboarding/recruiterInfo.tsx"),
    route("onboarding/candidate-info", "routes/onboarding/candidateInfo.tsx"),
  ]),
  layout("layouts/adminSidebar.tsx", [
    route("/admin", "routes/admin/admin.tsx"),
    route("/admin/candidates", "routes/admin/candidates.tsx"),
    route("/admin/admins", "routes/admin/admins.tsx"),
    route("/admin/recruiters", "routes/admin/recruiters.tsx"),
    route(
      "/admin/:listType/edit/:id",
      "routes/endpoints/admin/editListItem.tsx",
    ),
    route(
      "/admin/:listType/delete/:id",
      "routes/endpoints/admin/deleteListItem.tsx",
    ),
    route(
      "/admin/toggle-visibility/:id",
      "routes/endpoints/admin/toggleVisibility.tsx",
    ),
    route(
      "/bookmarks/toggle/:id",
      "routes/endpoints/recruiter/toggleBookmark.tsx",
    ),
    route(
      "/endpoints/candidate/profileHideManager/:id",
      "routes/endpoints/candidate/profileHideManager.tsx",
    ),
    route(
      "/admin/toggle-blocked/:id",
      "routes/endpoints/admin/toggleBlocked.tsx",
    ),
    route("/admin/skills", "routes/admin/skills.tsx"),
    route("/admin/deleteuser/:id", "routes/endpoints/admin/deleteUser.tsx"),
    route("/admin/programs", "routes/admin/programs.tsx"),
    route("/admin/prompts", "routes/admin/prompts.tsx"),
    route("/admin/languages", "routes/admin/languages.tsx"),
    route("/admin/competences", "routes/admin/competences.tsx"),
    route("/admin/educations", "routes/admin/educations.tsx"),
    route("/admin/posts", "routes/admin/posts.tsx"),
  ]),
  route(
    "/candidate/my-profile.stream",
    "routes/candidate/my-profile.stream.tsx",
  ),
  route("/my-profile/", "routes/candidate/my-profile.tsx", [
    route("general", "routes/candidate/edit/general-info.tsx"),
    route("edit-skills", "routes/candidate/edit/edit-skills.tsx"),
    route("add-project", "routes/candidate/edit/add-project.tsx"),
    route("edit-project/:slug", "routes/candidate/edit/edit-project.tsx"),
    route("edit-timeline", "routes/candidate/edit/edit-timeline.tsx", [
      index("routes/candidate/edit/add-timeline-event.tsx"),
      route("update/:id", "routes/candidate/edit/edit-timeline-event.tsx"),
    ]),
    route("edit-introduction", "routes/candidate/edit/edit-introduction.tsx"),
    route("edit-attachments", "routes/candidate/edit/edit-attachments.tsx"),
    route(
      "edit-get-to-know-me",
      "routes/candidate/edit/edit-get-to-know-me.tsx",
    ),
    route("edit-video", "routes/candidate/edit/edit-video.tsx"),
    route("edit-avatarimage", "routes/candidate/edit/edit-avatarimage.tsx"),
    route("edit-coverimage", "routes/candidate/edit/edit-coverimage.tsx"),
    route(
      "edit-internship-period",
      "routes/candidate/edit/edit-internship-period.tsx",
    ),
  ]),
] satisfies RouteConfig;
