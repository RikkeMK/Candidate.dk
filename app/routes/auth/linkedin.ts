import { authenticator } from "~/services/auth.server";
import type { Route } from "./+types/linkedin";

// Trigger the authentication process with the "linkedin" provider.
export async function action({ request }: Route.LoaderArgs) {
  await authenticator.authenticate("linkedin", request);
}
