import { authenticator } from "~/services/auth.server";
import type { Route } from "./+types/google";

// Trigger the authentication process with the "google" provider.
export async function action({ request }: Route.LoaderArgs) {
  await authenticator.authenticate("google", request);
}
