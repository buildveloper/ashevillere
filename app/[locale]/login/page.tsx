import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin sign-in",
  robots: { index: false, follow: false },
};

/**
 * The form reads `?next=` with useSearchParams, which requires a Suspense
 * boundary under the App Router. The fallback matches the heading area so the
 * swap does not shift layout.
 */
export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex w-full max-w-xl flex-col justify-center px-6 pb-24 pt-32">
          <div className="h-3 w-32 animate-pulse rounded bg-line" />
          <div className="mt-4 h-10 w-56 animate-pulse rounded bg-line" />
          <div className="mt-4 h-4 w-full max-w-sm animate-pulse rounded bg-line" />
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
