import {
  Html,
  Button,
  Heading,
  Text,
  Head,
  Img,
} from "@react-email/components";

export function PasswordReset({
  resetToken,
  firstName,
}: {
  resetToken: string;
  firstName: string;
}) {
  const appUrlEnv = process.env.APP_URL;

  if (process.env.NODE_ENV === "production" && !appUrlEnv) {
    throw new Error("APP_URL environment variable must be set in production.");
  }

  const appUrl = appUrlEnv ?? "http://localhost:5173";
  return (
    <Html lang="en" dir="ltr">
      <Head>
        <title>Reset your password</title>
      </Head>
      <Img
        width="183px"
        src="https://candidate.dk/assets/svg/logo-full.svg"
        alt="Candidate.dk logo"
      />
      <Heading as="h1">Password reset request</Heading>
      <Text>
        Hi {firstName}, <br />
        This is a confirmation that we have received your request to reset your
        password. Please click the button below to reset your password. The link
        is only valid for 15 minutes from the initial request.
      </Text>
      <Button
        href={`${appUrl}/reset-password/${resetToken}`}
        className="bg-primary rounded-full px-6 py-4 font-medium text-white"
      >
        Reset password
      </Button>
      <Text className="text-sm italic opacity-80">
        If you did not request a password reset, please ignore this email.
      </Text>
    </Html>
  );
}
