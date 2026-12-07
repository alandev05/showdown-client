"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { errorMessage, fieldErrors, register } from "@/lib/apiClient";
import { safeNext, useSession } from "@/lib/session";
import { PRIMARY_BUTTON } from "@/lib/styles";
import { withParam } from "@/lib/urls";
import {
  hasErrors,
  validateRegistration,
  type FieldErrors,
} from "@/lib/validation";
import type { Role } from "@/lib/types";
import TextField from "@/components/TextField";
import PasswordField from "@/components/PasswordField";


function RegisterView() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const { setUser } = useSession();
  const [role, setRole] = useState<Role>("player");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [githubHandle, setGithubHandle] = useState("");
  const [organization, setOrganization] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function choosePlayer() {
    setRole("player");
  }

  function chooseOrganizer() {
    setRole("organizer");
  }

  // only the field for the chosen role
  function roleFields() {
    if (role === "player") {
      return { githubHandle: githubHandle.trim() };
    }

    return { organization: organization.trim() };
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const fields = {
      firstName,
      lastName,
      email,
      phone,
      githubHandle,
      organization,
    };

    const found = validateRegistration(username, password, fields, role);
    setErrors(found);

    if (hasErrors(found)) {
      setFormError("invalid fields");
      return;
    }

    setBusy(true);

    try {
      const user = await register({
        username: username.trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        ...roleFields(),
      });

      setUser({ _id: user._id, username: user.username, role: user.role });
      router.push(next);
    } catch (err) {
      setErrors(fieldErrors(err));
      setFormError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex max-w-md flex-col gap-4"
    >
      <h1 className="text-3xl font-bold">Create an account</h1>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 font-semibold">Account type</legend>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-gray-900 px-3 has-[:checked]:bg-gray-100">
          <input
            type="radio"
            name="role"
            checked={role === "player"}
            onChange={choosePlayer}
          />
          <span>
            <span className="font-semibold">Player</span>: enter your bots in
            tournaments
          </span>
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-gray-900 px-3 has-[:checked]:bg-gray-100">
          <input
            type="radio"
            name="role"
            checked={role === "organizer"}
            onChange={chooseOrganizer}
          />
          <span>
            <span className="font-semibold">Organizer</span>: create tournaments
            and run them
          </span>
        </label>
      </fieldset>
      <TextField
        id="username"
        label="Username"
        value={username}
        onChange={setUsername}
        placeholder="e.g. alan_bots"
        autoComplete="username"
        required
        error={errors.username}
      />
      <PasswordField
        id="password"
        label="Password"
        value={password}
        onChange={setPassword}
        placeholder="At least 6 characters"
        autoComplete="new-password"
        error={errors.password}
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
        hint="Only you can see this."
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
        hint="Only you can see this."
      />
      {role === "player" ? (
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
          autoComplete="organization"
          required
          error={errors.organization}
        />
      )}
      {formError && (
        <p role="alert" className="text-red-700">
          {formError}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className={PRIMARY_BUTTON}
      >
        {busy ? "Creating your account…" : "Create account"}
      </button>
      <p>
        Already have an account?{" "}
        <Link href={withParam("/login", "next", next)} className="underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export default RegisterView;
