"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/session";
import { PRIMARY_BUTTON } from "@/lib/styles";
import type { SessionUser } from "@/lib/types";

interface NavLink {
  href: string;
  label: string;
}


function AccountLink({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const onOwnProfile = pathname === "/profile";

  return (
    <Link
      href="/profile"
      aria-current={onOwnProfile ? "page" : undefined}
      className="flex flex-col gap-0.5 rounded-lg px-3 py-2 hover:bg-gray-100 aria-[current=page]:bg-gray-100"
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 truncate font-semibold" title={user.username}>
          {user.username}
        </span>
        <span className="shrink-0 rounded-full bg-gray-900 px-2 py-0.5 text-xs text-white">
          {user.role}
        </span>
      </span>
      <span className="text-sm text-gray-700 underline">Your profile</span>
    </Link>
  );
}


function Nav() {
  const pathname = usePathname();
  const { user } = useSession();
  const links: NavLink[] = [
    { href: "/", label: "Home" },
    { href: "/search", label: "Search" },
  ];

  if (user?.role === "player") {
    links.push({ href: "/bots", label: "My bots" });
  }

  if (user?.role === "organizer") {
    links.push({ href: "/organizer", label: "Organizer" });
  }

  // exact match for home
  function isCurrent(href: string) {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname.startsWith(href);
  }

  function renderLink(link: NavLink) {
    return (
      <Link
        key={link.href}
        href={link.href}
        aria-current={isCurrent(link.href) ? "page" : undefined}
        className="rounded-lg px-3 py-3 hover:bg-gray-100 aria-[current=page]:bg-gray-100 aria-[current=page]:font-semibold"
      >
        {link.label}
      </Link>
    );
  }

  return (
    <aside className="flex w-full shrink-0 flex-col gap-3 border-b border-gray-200 p-3 md:sticky md:top-0 md:h-screen md:w-56 md:gap-6 md:border-r md:border-b-0 md:p-4">
      {user && <AccountLink user={user} />}
      <nav
        aria-label="Main"
        className="flex flex-row flex-wrap gap-1 md:flex-col"
      >
        {links.map(renderLink)}
      </nav>
      {!user && (
        <Link
          href="/login"
          className={`${PRIMARY_BUTTON} flex items-center justify-center`}
        >
          Sign in
        </Link>
      )}
      <div className="flex md:mt-auto md:flex-col">
        {renderLink({ href: "/privacy", label: "Privacy policy" })}
      </div>
    </aside>
  );
}

export default Nav;
