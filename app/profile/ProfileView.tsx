"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ProfileGroups from "@/components/ProfileGroups";
import RequireSignIn from "@/components/RequireSignIn";
import TextField from "@/components/TextField";
import { ErrorMessage, Loading } from "@/components/LoadState";
import {
  errorMessage,
  fieldErrors,
  getUser,
  signOut,
  updateUser,
} from "@/lib/apiClient";
import { useSession } from "@/lib/session";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/lib/styles";
import useLoad from "@/lib/useLoad";
import { hasErrors, validateProfile, type FieldErrors } from "@/lib/validation";
import type { SessionUser, User } from "@/lib/types";


function EditForm({
  user,
  onSaved,
}: {
  user: User;
  onSaved: () => void;
}) {
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email, setEmail] = useState(user.email ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [githubHandle, setGithubHandle] = useState(user.githubHandle ?? "");
  const [organization, setOrganization] = useState(user.organization ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaved(false);
    const fields = {
      firstName,
      lastName,
      email,
      phone,
      githubHandle,
      organization,
    };

    const found = validateProfile(fields, user.role);
    setErrors(found);

    if (hasErrors(found)) {
      setFormError("invalid fields");
      return;
    }

    setBusy(true);

    try {
      const changes =
        user.role === "player"
          ? { firstName, lastName, email, phone, githubHandle }
          : { firstName, lastName, email, phone, organization };
      await updateUser(user._id, changes);
      setSaved(true);
      onSaved();
    } catch (err) {
      setErrors(fieldErrors(err));
      setFormError(errorMessage(err));
    }

    setBusy(false);
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex max-w-xl flex-col gap-4 rounded-xl border border-gray-200 p-4"
    >
      <h2 className="text-xl font-semibold">Your details</h2>
      <TextField
        id="username"
        label="Username"
        value={user.username}
        placeholder="Username"
        readOnly
        hint="Usernames can't be changed."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="firstName"
          label="First name"
          value={firstName}
          onChange={setFirstName}
          placeholder="e.g. Alan"
          autoComplete="given-name"
          required
          error={errors.firstName}
        />
        <TextField
          id="lastName"
          label="Last name"
          value={lastName}
          onChange={setLastName}
          placeholder="e.g. Turing"
          autoComplete="family-name"
          required
          error={errors.lastName}
        />
      </div>
      <TextField
        id="email"
        type="email"
        label="Email"
        value={email}
        onChange={setEmail}
        placeholder="name@example.com"
        autoComplete="email"
        required
        error={errors.email}
        hint="Private: only you can see this."
      />
      <TextField
        id="phone"
        type="tel"
        label="Phone (optional)"
        value={phone}
        onChange={setPhone}
        placeholder="e.g. 555-123-4567"
        autoComplete="tel"
        error={errors.phone}
        hint="Private: only you can see this."
      />
      {user.role === "player" ? (
        <TextField
          id="githubHandle"
          label="GitHub username"
          value={githubHandle}
          onChange={setGithubHandle}
          placeholder="e.g. alandev"
          required
          error={errors.githubHandle}
        />
      ) : (
        <TextField
          id="organization"
          label="Organization"
          value={organization}
          onChange={setOrganization}
          placeholder="e.g. UT Poker Club"
          required
          error={errors.organization}
        />
      )}
      {formError && (
        <p role="alert" className="text-red-700">
          {formError}
        </p>
      )}
      {saved && (
        <p role="status" className="text-green-800">
          saved
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className={`${PRIMARY_BUTTON} self-start`}
      >
        {busy ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}



function LogOutButton() {
  const router = useRouter();
  const { setUser } = useSession();

  async function onClick() {
    await signOut();
    setUser(null);
    router.push("/");
  }

  return (
    <button type="button" onClick={onClick} className={SECONDARY_BUTTON}>
      Log out
    </button>
  );
}


function OwnProfile({ sessionUser }: { sessionUser: SessionUser }) {
  function loadProfile() {
    return getUser(sessionUser._id);
  }

  const { data: user, error, reload } = useLoad(sessionUser._id, loadProfile);

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!user) {
    return <Loading what="your profile" />;
  }

  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold">
            {user.firstName} {user.lastName}
          </h1>
          <p className="flex flex-wrap gap-x-3 text-gray-700">
            <span>@{user.username}</span>
            <span className="capitalize">{user.role}</span>
            <Link href={`/profile/${user._id}`} className="underline">
              See your public profile
            </Link>
          </p>
        </div>
        <LogOutButton />
      </header>
      <EditForm user={user} onSaved={reload} />
      <ProfileGroups user={user} />
    </div>
  );
}


function ProfileView() {
  const { user } = useSession();

  return (
    <RequireSignIn>{user && <OwnProfile sessionUser={user} />}</RequireSignIn>
  );
}

export default ProfileView;
