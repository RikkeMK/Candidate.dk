import { Authenticator } from "remix-auth";
import { FormStrategy } from "remix-auth-form";
import { CodeChallengeMethod, OAuth2Strategy } from "remix-auth-oauth2";
import { LinkedInStrategy } from "remix-auth-linkedin-next";
import bcrypt from "bcryptjs";
import User from "~/db/models/User";
import { sessionStorage } from "./session.server";
import { redirect } from "react-router";
import Recruiter from "~/db/models/Recruiter";
import Candidate from "~/db/models/Candidate";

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

      // Split the name into first and last name
      const { firstName, lastName } = splitName(googleUser.name);

      // Find or create the user in the database
      const userId = await findOrCreateUser(
        firstName, // First name
        lastName, // Last name
        true, // Email verified
        googleUser.email, // Email
        "intro", // Role
        googleUser.picture, // Profile picture
      );

      return { _id: userId };
    },
  ),
  "google",
);

//______________________ LINKEDIN AUTHENTICATION ______________________
authenticator.use(
  // LinkedIn OAuth app credentials
  new LinkedInStrategy(
    {
      clientId: process.env.LINKEDIN_CLIENT_TEST_ID!,
      clientSecret: process.env.LINKEDIN_CLIENT_TEST_SECRET!,
      redirectURI: process.env.LINKEDIN_CALLBACK_TEST_URL!,
      scopes: ["openid", "profile", "email"],
    },
    async ({ tokens, profile }) => {
      // Get user info from LinkedIn
      const linkedinUser = await getLinkedinUser(tokens.accessToken());

      // Find or create the user in the database
      const userId = await findOrCreateUser(
        linkedinUser.given_name, // First name
        linkedinUser.family_name, // Last name
        true, // Email verified
        linkedinUser.email, // Email
        "intro", // Role
        linkedinUser.picture, // Profile picture
      );

      return { _id: userId };
    },
  ),
  "linkedin",
);

//______________________ FORM AUTHENTICATION ______________________

authenticator.use(
  new FormStrategy(async ({ form }) => {
    // get the email and password from the form
    const email = form.get("email");
    const password = form.get("password");

    // Validate if the email is provided, is a string and is not only white spaces
    if (!email || typeof email !== "string" || !email.trim()) {
      throw new Error("Email is required and must be a string");
    }

    // Validate if the password is provided, is a string and is not only white spaces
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

// Helper function to get user info from Google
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

// Helper function to verify user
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

  return user._id.toString();
}

// _____________________ AUTH UTIL FUNCTIONS ______________________

// Get the user from the session
export async function getUser(request: Request) {
  const session = await sessionStorage.getSession(
    request.headers.get("Cookie"),
  );
  return session.get("user");
}

export async function getUserData(request: Request) {
  const _id = await getUser(request);
  const user = await User.findOne({ _id })
    .select("_id firstName lastName email avatar role cover")
    .lean();
  return user;
}

export async function getEnhancedUserData(request: Request) {
  const user = await getUserData(request);
  if (!user) return null;

  // get the recruiter or candidate id with the user data
  if (user.role === "recruiter") {
    const recruiter = await Recruiter.findOne({
      userId: user._id,
    }).lean();
    if (recruiter) {
      return { ...user, recruiterId: recruiter._id };
    }
  } else if (user.role === "candidate") {
    const candidate = await Candidate.findOne({
      userId: user._id,
    }).lean();
    if (candidate) {
      return { ...user, candidateId: candidate._id };
    }
  }

  return user;
}

// __________________________ REQUIRE FUNCTIONS __________________________

export async function requireUser(request: Request) {
  const user = await getUserData(request);
  if (!user) {
    throw new Response("You must be signed in to view this page.", {
      status: 401,
      statusText: "Unauthorized",
    });
  }
  return user;
}

export async function requireAdmin(request: Request) {
  const user = await getUserData(request);
  if (!user) {
    throw new Response("You must be signed in to view this page.", {
      status: 401,
      statusText: "Unauthorized",
    });
  }

  if (user.role !== "admin") {
    throw new Response("You must be signed in as an admin to view this page.", {
      status: 403,
      statusText: "Forbidden",
    });
  }
  return user;
}

export async function requireCandidate(request: Request) {
  const user = await getUserData(request);
  if (!user) {
    throw new Response("You must be signed in to view this page.", {
      status: 401,
      statusText: "Unauthorized",
    });
  }

  if (user.role !== "candidate") {
    throw new Response(
      "You must be signed in as a candidate to view this page.",
      {
        status: 403,
        statusText: "Forbidden",
      },
    );
  }
  return user;
}

export async function requireRecruiter(request: Request) {
  const user = await getUserData(request);
  if (!user) {
    throw new Response("You must be signed in to view this page.", {
      status: 401,
      statusText: "Unauthorized",
    });
  }

  if (user.role !== "recruiter") {
    throw new Response(
      "You must be signed in as a recruiter to view this page.",
      {
        status: 403,
        statusText: "Forbidden",
      },
    );
  }

  return user;
}
