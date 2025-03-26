import { Authenticator } from "remix-auth";
import { FormStrategy } from "remix-auth-form";
import { CodeChallengeMethod, OAuth2Strategy } from "remix-auth-oauth2";
import { LinkedInStrategy } from "remix-auth-linkedin-next";
import bcrypt from "bcryptjs";
import User from "~/db/models/User";
import Candidate from "~/db/models/Candidate";
import { sessionStorage } from "./session.server";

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
        true,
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

//______________________ GOOGLE AUTHENTICATION ______________________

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
        true,
        linkedinUser.email,
        "candidate",
        linkedinUser.picture,
      );

      return { _id: userId };
    },
  ),
  "linkedin",
);

//______________________ FORM AUTHENTICATION ______________________

authenticator.use(
  new FormStrategy(async ({ form }) => {
    const email = form.get("email");
    const password = form.get("password");

    // do some validation, errors are saved in the sessionErrorKey
    if (!email || typeof email !== "string" || !email.trim()) {
      throw new Error("Email is required and must be a string");
    }

    if (!password || typeof password !== "string" || !password.trim()) {
      throw new Error("Password is required and must be a string");
    }

    // verify the user
    const userId = await verifyUser(email, password);
    return { _id: userId };
  }),
  "form",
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
  emailVerified: boolean,
  email: string,
  role: string,
  image: string,
) {
  let dbUser = await User.findOne({ email }).lean();
  if (!dbUser) {
    dbUser = await User.create({
      firstName,
      lastName,
      emailVerified,
      email,
      role,
      image,
    });
  }
  return dbUser._id.toString();
}

async function verifyUser(email: string, password: string) {
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new Error("No user found with this email.");
  }

  if (!user.password) {
    throw new Error(
      "This account was created using a social login provider. Please sign in with a provider instead.",
    );
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    throw new Error("Invalid password.");
  }

  // return the user id to be stored in the session
  return user._id.toString();
}

// _____________________ AUTH UTIL FUNCTIONS ______________________

export async function getUser(request: Request) {
  const session = await sessionStorage.getSession(
    request.headers.get("Cookie"),
  );
  return session.get("user");
}
