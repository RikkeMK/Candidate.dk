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
        href={`http://candidate.dk/reset-password?token=${resetToken}`}
        className="bg-primary rounded-[6px] px-6 py-[14px] font-medium text-white"
      >
        Reset password
      </Button>
      <Text className="text-sm italic opacity-80">
        If you did not request a password reset, please ignore this email.
      </Text>
    </Html>
  );
}

export function AdminResetPassword({
  resetToken,
  firstName,
}: {
  resetToken: string;
  firstName: string;
}) {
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
      <Heading as="h1">Please reset your admin password</Heading>
      <Text>
        Hi {firstName}, <br />
        there has been recently created an admin account on Candidate.dk. Please
        click the button below to reset your password. The link is only valid
        for 15 minutes from the initial request.
      </Text>
      <Button
        href={`http://candidate.dk/reset-password?token=${resetToken}`}
        className="bg-primary rounded-[6px] px-6 py-[14px] font-medium text-white"
      >
        Reset password
      </Button>
      <Text className="text-sm italic opacity-80">
        If you did not request a password reset, please ignore this email.
      </Text>
    </Html>
  );
}
