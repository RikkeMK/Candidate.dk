import { Authenticator } from "remix-auth";
import { FormStrategy } from "remix-auth-form";
import { CodeChallengeMethod, OAuth2Strategy } from "remix-auth-oauth2";
import { LinkedInStrategy } from "remix-auth-linkedin-next";
import bcrypt from "bcryptjs";
import User, { type UserType } from "~/db/models/User";
import { sessionStorage } from "./session.server";
import Recruiter, { type RecruiterType } from "~/db/models/Recruiter";
import Candidate, { type CandidateType } from "~/db/models/Candidate";
import Admin, { type AdminType } from "~/db/models/Admin";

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

      // Track login time
      await updateLastLogin(userId);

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

      // Track login time
      await updateLastLogin(userId);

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
    // Track login time
    await updateLastLogin(userId);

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

//Helper function to track last login time
async function updateLastLogin(userId: string) {
  await User.findByIdAndUpdate(userId, { lastLogin: new Date() });
}

// _____________________ AUTH UTIL FUNCTIONS ______________________

type SessionUser = {
  _id: string;
};

// Get the user from the session
export async function getUser(
  request: Request,
): Promise<SessionUser | undefined> {
  const session = await sessionStorage.getSession(
    request.headers.get("Cookie"),
  );
  return session.get("user");
}

export type UserData = Pick<
  UserType,
  "_id" | "firstName" | "lastName" | "email" | "avatar" | "role" | "cover"
> & {
  adminId?: AdminType["_id"];
  recruiterId?: RecruiterType["_id"];
  candidateId?: CandidateType["_id"];
};

// Cache to store user activity timestamps
const userActivityCache = new Map<string, number>();
//Rate limit for user activity
const THROTTLE_INTERVAL = 1000 * 60 * 360; // Every sixth hour

export async function getUserData(request: Request): Promise<UserData | null> {
  const userFromSession = await getUser(request);

  if (!userFromSession || !userFromSession._id) {
    return null;
  }
  // THROTTLE START
  const userId = userFromSession._id;
  const now = Date.now();
  const lastUpdated = userActivityCache.get(userId) || 0;

  if (now - lastUpdated > THROTTLE_INTERVAL) {
    await User.findByIdAndUpdate(userId, {
      lastActive: now,
    });
    userActivityCache.set(userId, now);
    console.log("User last active time updated");
  }
  // THROTTLE END

  const user = await User.findById(userFromSession._id)
    .select("_id firstName lastName email avatar role cover")
    .lean();

  if (!user) {
    return null;
  }

  switch (user.role) {
    case "admin":
      const admin = await Admin.exists({
        userId: user._id,
      });
      if (admin) {
        return { ...user, adminId: admin._id };
      }
      break;
    case "recruiter":
      const recruiter = await Recruiter.exists({
        userId: user._id,
      });
      if (recruiter) {
        return { ...user, recruiterId: recruiter._id };
      }
      break;
    case "candidate":
      const candidate = await Candidate.exists({
        userId: user._id,
      });
      if (candidate) {
        return { ...user, candidateId: candidate._id };
      }
      break;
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
  const user = await requireUser(request);

  if (user.role !== "admin") {
    throw new Response("You must be signed in as an admin to view this page.", {
      status: 403,
      statusText: "Forbidden",
    });
  }
  return user;
}

export async function requireCandidate(request: Request) {
  const user = await requireUser(request);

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
  const user = await requireUser(request);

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
