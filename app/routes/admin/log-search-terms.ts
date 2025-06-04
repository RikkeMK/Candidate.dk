import SearchLog from "~/db/models/SearchLog";
import { getUserData } from "~/services/auth.server";
import type { Route } from "./+types/log-search-terms";

export async function action({ request }: Route.ActionArgs) {
  const currentUser = await getUserData(request);
  if (currentUser?.role !== "recruiter") {
    return new Response("Forbidden", { status: 403 });
  }

  const formData = await request.formData();
  // Helper function to pick and convert form data arrays
  const pickArr = (key: string) =>
    formData.getAll(key).filter(Boolean).map(String);

  try {
    await SearchLog.create({
      q: formData.get("q")?.toString(),
      skills: pickArr("skills"),
      programs: pickArr("programs"),
      educations: pickArr("educations"),
      employmentType: formData.get("employmentType")?.toString() || undefined,
      bookmarked: formData.get("bookmarked") === "true" || undefined,
      newOnly: formData.get("newOnly") === "true" || undefined,
      anonymous: formData.get("anonymous") === "true" || undefined,
    });
  } catch (error) {
    console.error("Failed to log search", error);
    return new Response("Error", { status: 500 });
  }

  return new Response(null, { status: 204 });
}
