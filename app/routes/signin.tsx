import { Form } from "react-router";

export default function Signin() {
  return (
    <>
      <Form method="post" action="/auth/linkedin" className="mt-4 w-full">
        <div className="w-full">
          <button className="">Sign In with Linkedin</button>
        </div>
      </Form>
      <Form method="post" action="/auth/google" className="mt-4 w-full">
        <div className="w-full">
          <button className="">Sign In with Google</button>
        </div>
      </Form>
    </>
  );
}
