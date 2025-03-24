import { Authenticator } from "remix-auth";
import { CodeChallengeMethod, OAuth2Strategy } from "remix-auth-oauth2";
import User from "~/db/models/User";

// Create instance of the authenticator
export const authenticator = new Authenticator<{ _id: string }>();

//______________________ GOOGLE AUTHENTICATION ______________________
authenticator.use(
  new OAuth2Strategy(
    // Google OAuth app credentials
    {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorizationEndpoint: "https://accounts.google.com/o/oauth2/auth",
      tokenEndpoint: "https://oauth2.googleapis.com/token",
      redirectURI: process.env.GOOGLE_CALLBACK_URL!,
      scopes: ["openid", "email", "profile"],
      codeChallengeMethod: CodeChallengeMethod.S256, // Recommended security measure
    },
    async ({ tokens, request }) => {
      // Get user info from Google
      const googleUser = await getGoogleUser(tokens.accessToken());

      // Find or create user in the database.
      const userId = await findOrCreateUser(
        googleUser.name,
        googleUser.email,
        googleUser.picture,
      );

      // Return the user id
      return { _id: userId };
    },
  ),
  "google",
);

// Helper function tp get user info from Google
async function getGoogleUser(accessToken: string) {
  const response = await fetch(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );

  if (!response.ok) {
    throw new Error(
      `Google API Error: ${response.status} ${response.statusText}`,
    );
  }

  return response.json();
}

// Helper function to find or create user in the database
async function findOrCreateUser(
  firstName: string,
  mail: string,
  image: string,
) {
  let dbUser = await User.findOne({ mail }).lean();
  if (!dbUser) {
    dbUser = await User.create({ firstName, mail, image });
  }
  return dbUser._id.toString();
}
