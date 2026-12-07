"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import ProfileGroups from "@/components/ProfileGroups";
import { ErrorMessage, Loading } from "@/components/LoadState";
import { getUser } from "@/lib/apiClient";
import { formatDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import useLoad from "@/lib/useLoad";


function PublicProfileView() {
  const { userId } = useParams<{ userId: string }>();
  const { user: me } = useSession();

  function loadProfile() {
    return getUser(userId);
  }

  const { data: profile, error } = useLoad(userId, loadProfile);

  if (error) {
    return (
      <div className="flex flex-col gap-2">
        <ErrorMessage message={error} />
        <p>
          <Link href="/" className="underline">
            Go to the home page
          </Link>
        </p>
      </div>
    );
  }

  if (!profile) {
    return <Loading what="this profile" />;
  }

  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold">
          {profile.firstName} {profile.lastName}
        </h1>
        <p className="flex flex-wrap gap-x-3 text-gray-700">
          <span>@{profile.username}</span>
          <span className="capitalize">{profile.role}</span>
          {profile.role === "player" && profile.githubHandle && (
            <a
              href={`https://github.com/${profile.githubHandle}`}
              className="underline"
              target="_blank"
              rel="noreferrer"
            >
              GitHub: {profile.githubHandle}
            </a>
          )}
          {profile.role === "organizer" && profile.organization && (
            <span>{profile.organization}</span>
          )}
          <span>Joined {formatDate(profile.createdAt)}</span>
        </p>
        {me?._id === profile._id && (
          <p>
            <Link href="/profile" className="underline">
              This is you. Edit your profile
            </Link>
          </p>
        )}
      </header>
      <ProfileGroups user={profile} />
    </div>
  );
}

export default PublicProfileView;
