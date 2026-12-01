import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return <p>Set up Clerk authentication to create an account.</p>;
  }
  return <SignUp />;
}
