import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return <p>Set up Clerk authentication to sign in.</p>;
  }
  return <SignIn />;
}
