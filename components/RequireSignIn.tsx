"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/session";
import { withParam } from "@/lib/urls";
import type { Role } from "@/lib/types";


// require sign in and role
function RequireSignIn({
  role,
  children,
}: {
  role?: Role;
  children: React.ReactNode;
}) {
  const { user, loaded } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loaded && !user) {
      router.replace(withParam("/login", "next", pathname));
    }
  }, [loaded, user, router, pathname]);

  if (!loaded || !user) {
    return <p className="text-gray-600">Checking your sign-in…</p>;
  }

  if (role && user.role !== role) {
    return (
      <p role="alert">
        {role} role required{" "}
        <Link href="/" className="underline">
          Go home
        </Link>
      </p>
    );
  }

  return <>{children}</>;
}

export default RequireSignIn;
