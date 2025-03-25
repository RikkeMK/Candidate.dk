import { Authenticator } from "remix-auth";
import { CodeChallengeMethod, OAuth2Strategy } from "remix-auth-oauth2";
import { LinkedInStrategy } from "remix-auth-linkedin-next";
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
      const { firstName, lastName } = splitName(googleUser.name);
      const userId = await findOrCreateUser(
        firstName,
        lastName,
        googleUser.email,
        "candidate",
        googleUser.picture,
      );

      // Return the user id
      return { _id: userId };
    },
  ),
  "google",
);

//______________________ LINKEDIN AUTHENTICATION ______________________
// authenticator.use(
//   new OAuth2Strategy(
//     {
//       clientId: process.env.LINKEDIN_CLIENT_TEST_ID!,
//       clientSecret: process.env.LINKEDIN_CLIENT_TEST_SECRET!,
//       authorizationEndpoint: "https://www.linkedin.com/oauth/v2/authorization",
//       tokenEndpoint: "https://www.linkedin.com/oauth/v2/accessToken",
//       redirectURI: process.env.LINKEDIN_CALLBACK_TEST_URL!,
//       scopes: ["openid", "profile", "email"],
//       codeChallengeMethod: CodeChallengeMethod.S256,
//     },
//     async ({ tokens, request }) => {
//       const linkedinUser = await getLinkedinUser(tokens.accessToken());

//       const userId = await findOrCreateUser(
//         linkedinUser.given_name,
//         linkedinUser.family_name,
//         linkedinUser.email,
//         "candidate",
//         linkedinUser.email,
//         linkedinUser.picture,
//       );

//       return { _id: userId };
//     },
//   ),
//   "linkedin",
// );

authenticator.use(
  new LinkedInStrategy(
    {
      clientId: process.env.LINKEDIN_CLIENT_TEST_ID!,
      clientSecret: process.env.LINKEDIN_CLIENT_TEST_SECRET!,
      redirectURI: process.env.LINKEDIN_CALLBACK_TEST_URL!,
      scopes: ["openid", "profile", "email"],
    },
    async ({ tokens, profile }) => {
      const linkedinUser = await getLinkedinUser(tokens.accessToken());
      const userId = await findOrCreateUser(
        linkedinUser.given_name,
        linkedinUser.family_name,
        "candidate",
        linkedinUser.email,
        linkedinUser.picture,
      );

      return { _id: userId };
    },
  ),
  "linkedin",
);

// _______________________HELPER FUNCTIONS______________________

// Helper function to split first and last name
function splitName(name: string) {
  const parts = name.split(" ");
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

// Helper function to get user info from LinkedIn
async function getLinkedinUser(accessToken: string) {
  const response = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `LinkedIn API Error: ${response.status} ${response.statusText}`,
    );
  }

  return response.json();
}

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
  lastName: string,
  email: string,
  role: string,
  image: string,
) {
  let dbUser = await User.findOne({ email }).lean();
  if (!dbUser) {
    dbUser = await User.create({
      firstName,
      lastName,
      email,
      role,
      image,
    });
  }
  return dbUser._id.toString();
}
