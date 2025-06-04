// app/routes/api/log-search.ts
import type { ActionArgs } from "@remix-run/node";
import SearchLog from "~/db/models/SearchLog";
import { getUserData } from "~/services/auth.server";

export async function action({ request }: ActionArgs) {
  const fd = await request.formData();

  const currentUser = await getUserData(request);
  if (currentUser?.role !== "recruiter") {
    return new Response("Forbidden", { status: 403 });
  }

  const pickArr = (key: string) => fd.getAll(key).filter(Boolean).map(String);

  try {
    await SearchLog.create({
      q: fd.get("q")?.toString(),
      skills: pickArr("skills"),
      programs: pickArr("programs"),
      educations: pickArr("educations"),
      employmentType: fd.get("employmentType")?.toString() || undefined,
      bookmarked: fd.get("bookmarked") === "true" || undefined,
      newOnly: fd.get("newOnly") === "true" || undefined,
      anonymous: fd.get("anonymous") === "true" || undefined,
    });
  } catch (err) {
    console.error("Failed to log search", err);
    return new Response("Error", { status: 500 });
  }

  return new Response(null, { status: 204 });
}
