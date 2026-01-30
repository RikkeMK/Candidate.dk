import {
  Html,
  Button,
  Heading,
  Text,
  Head,
  Img,
} from "@react-email/components";
import type { UserType } from "~/db/models/User";

// typescript usage
export function UserVerification({
  token,
  firstname,
}: {
  token: string;
  firstname: string;
}) {
  return (
    <Html lang="en" dir="ltr">
      <Head>
        <title>Verify your email</title>
      </Head>
      <img
        src="https://candidate.dk/assets/svg/logo-full.svg"
        alt="Candidate.dk logo"
      />
      <Heading as="h1">Verify your email</Heading>
      <Text>
        Hi {firstname}, <br />
        Thank you for signing up with Candidate.dk. Please verify your email
        address by clicking the button below.
      </Text>
      <Button
        href={`http://candidate.dk/verify-email?token=${token}`}
        className="bg-primary rounded-[6px] px-6 py-[14px] font-medium text-white"
      >
        Verify email
      </Button>
      <Text className="text-sm italic opacity-80">
        If you did not request a password reset, please ignore this email.
      </Text>
    </Html>
  );
}

// typescript usage
export function AdminVerification({
  token,
  adminUser,
  firstName,
  userEmail,
}: {
  token: string;
  adminUser: UserType;
  firstName: string;
  userEmail: string;
}) {
  return (
    <Html lang="en" dir="ltr">
      <Head>
        <title>Verify your email</title>
      </Head>
      <Img
        width="183px"
        src="https://candidate.dk/assets/svg/logo-full.svg"
        alt="Candidate.dk logo"
      />
      <Heading as="h1">Verify your email</Heading>
      <Text>
        Hi {firstName}, <br />
        {adminUser?.firstName} {adminUser?.lastName} has created an admin
        account for you on Candidate.dk. Please verify your email address by
        clicking the button below.
      </Text>
      <Button
        href={`https://candidate.dk/verify-email/admin?token=${token}&email=${userEmail}`}
        className="bg-primary rounded-[6px] px-6 py-[14px] font-medium text-white"
      >
        Verify email
      </Button>
      <Text>
        or copy and paste the following link into your browser:
        https://candidate.dk/verify-email/admin?token={token}&email={userEmail}
      </Text>
    </Html>
  );
}
