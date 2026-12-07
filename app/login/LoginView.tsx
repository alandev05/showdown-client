"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { errorMessage, signIn } from "@/lib/apiClient";
import { safeNext, useSession } from "@/lib/session";
import { PRIMARY_BUTTON } from "@/lib/styles";
import { withParam } from "@/lib/urls";
import TextField from "@/components/TextField";
import PasswordField from "@/components/PasswordField";


function LoginView() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const { setUser } = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("username and password required");
      return;
    }

    setBusy(true);

    try {
      const user = await signIn(username.trim(), password);
      setUser(user);
      router.push(next);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex max-w-sm flex-col gap-4"
    >
      <h1 className="text-3xl font-bold">Sign in</h1>
      <TextField
        id="username"
        label="Username"
        value={username}
        onChange={setUsername}
        placeholder="Your username"
        autoComplete="username"
        required
      />
      <PasswordField
        id="password"
        label="Password"
        value={password}
        onChange={setPassword}
        placeholder="Your password"
        autoComplete="current-password"
      />
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className={PRIMARY_BUTTON}
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <p>
        New here?{" "}
        <Link href={withParam("/register", "next", next)} className="underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export default LoginView;
