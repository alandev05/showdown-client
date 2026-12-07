"use client";

import Link from "next/link";
import { useState } from "react";
import RequireSignIn from "@/components/RequireSignIn";
import StatusBadge from "@/components/StatusBadge";
import TextField from "@/components/TextField";
import { ErrorMessage, Loading } from "@/components/LoadState";
import {
  createTournament,
  deleteTournament,
  errorMessage,
  fieldErrors,
  findTournaments,
  runRound,
  updateTournament,
} from "@/lib/apiClient";
import { formatCount, formatCurrency } from "@/lib/format";
import { useSession } from "@/lib/session";
import {
  DANGER_BUTTON,
  DANGER_OUTLINE_BUTTON,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "@/lib/styles";
import type { SessionUser, Tournament, TournamentInput } from "@/lib/types";
import useLoad from "@/lib/useLoad";
import {
  hasErrors,
  validateTournament,
  type FieldErrors,
} from "@/lib/validation";

interface FormValues {
  name: string;
  handsPerMatch: string;
  prizePool: string;
}

interface TournamentFormProps {
  idPrefix: string;
  initial: FormValues;
  submitLabel: string;
  onSubmit: (input: TournamentInput) => Promise<void>;
  onCancel?: () => void;
}

interface TournamentCardProps {
  tournament: Tournament;
  onChanged: () => void;
}

const EMPTY_FORM: FormValues = {
  name: "",
  handsPerMatch: "1000",
  prizePool: "0",
};


function TournamentForm(props: TournamentFormProps) {
  const [name, setName] = useState(props.initial.name);
  const [handsPerMatch, setHandsPerMatch] = useState(
    props.initial.handsPerMatch,
  );
  const [prizePool, setPrizePool] = useState(props.initial.prizePool);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const found = validateTournament(name, handsPerMatch, prizePool);
    setErrors(found);

    if (hasErrors(found)) {
      setFormError("invalid fields");
      return;
    }

    setBusy(true);

    try {
      await props.onSubmit({
        name: name.trim(),
        handsPerMatch: Number(handsPerMatch),
        prizePool: Number(prizePool),
      });

      setErrors({});
    } catch (err) {
      setErrors(fieldErrors(err));
      setFormError(errorMessage(err));
    }

    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextField
        id={`${props.idPrefix}-name`}
        label="Name"
        value={name}
        onChange={setName}
        placeholder="e.g. Winter Open"
        required
        error={errors.name}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id={`${props.idPrefix}-hands`}
          type="number"
          label="Hands per match"
          value={handsPerMatch}
          onChange={setHandsPerMatch}
          placeholder="e.g. 1000"
          min={1}
          max={5000}
          step={1}
          required
          error={errors.handsPerMatch}
          hint="More hands means less luck. Up to 5,000."
        />
        <TextField
          id={`${props.idPrefix}-prize`}
          type="number"
          label="Prize pool ($)"
          value={prizePool}
          onChange={setPrizePool}
          placeholder="e.g. 500"
          min={0}
          step="any"
          required
          error={errors.prizePool}
          hint="Play money, shown to players."
        />
      </div>
      {formError && (
        <p role="alert" className="text-red-700">
          {formError}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className={PRIMARY_BUTTON}>
          {busy ? "Saving…" : props.submitLabel}
        </button>
        {props.onCancel && (
          <button
            type="button"
            onClick={props.onCancel}
            className={SECONDARY_BUTTON}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}


function TournamentCard({ tournament, onChanged }: TournamentCardProps) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [running, setRunning] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const isOpen = tournament.status === "open";
  const canRun = isOpen && tournament.entries.length >= 2;

  async function onSave(input: TournamentInput) {
    await updateTournament(tournament._id, input);
    setEditing(false);
    onChanged();
  }

  function startEditing() {
    setEditing(true);
  }

  function stopEditing() {
    setEditing(false);
  }

  function askToDelete() {
    setConfirmingDelete(true);
  }

  function cancelDelete() {
    setConfirmingDelete(false);
  }

  async function confirmDelete() {
    setActionError(null);

    try {
      await deleteTournament(tournament._id);
      onChanged();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  async function onRun() {
    setActionError(null);
    setRunning(true);

    try {
      await runRound(tournament._id);
      onChanged();
    } catch (err) {
      setActionError(errorMessage(err));
    }

    setRunning(false);
  }

  function renderActions() {
    if (editing) {
      return (
        <TournamentForm
          idPrefix={`edit-${tournament._id}`}
          initial={{
            name: tournament.name,
            handsPerMatch: String(tournament.handsPerMatch),
            prizePool: String(tournament.prizePool),
          }}
          submitLabel="Save changes"
          onSubmit={onSave}
          onCancel={stopEditing}
        />
      );
    }

    if (confirmingDelete) {
      return (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-lg bg-red-50 p-3"
        >
          <p className="flex-1">
            Delete {tournament.name}? Its matches and standings will be lost.
          </p>
          <button onClick={confirmDelete} className={DANGER_BUTTON}>
            Delete
          </button>
          <button onClick={cancelDelete} className={SECONDARY_BUTTON}>
            Cancel
          </button>
        </div>
      );
    }

    return (
      <div className="flex flex-wrap gap-3">
        {isOpen && (
          <button
            onClick={onRun}
            disabled={!canRun || running}
            className={PRIMARY_BUTTON}
          >
            {running ? "Playing every match…" : "Run round"}
          </button>
        )}
        <button onClick={startEditing} className={SECONDARY_BUTTON}>
          Edit
        </button>
        <button onClick={askToDelete} className={DANGER_OUTLINE_BUTTON}>
          Delete
        </button>
        {tournament.status === "complete" && (
          <Link
            href={`/tournaments/${tournament._id}`}
            className="flex min-h-11 items-center underline"
          >
            See the standings
          </Link>
        )}
      </div>
    );
  }

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/tournaments/${tournament._id}`}
          className="min-w-0 flex-1 truncate text-lg font-semibold underline"
          title={tournament.name}
        >
          {tournament.name}
        </Link>
        <StatusBadge status={tournament.status} />
      </div>
      <p className="flex flex-wrap gap-x-3 tabular-nums text-gray-700">
        <span>{tournament.entries.length} bots entered</span>
        <span>{formatCount(tournament.handsPerMatch)} hands per match</span>
        <span>{formatCurrency(tournament.prizePool)} prize pool</span>
      </p>
      {actionError && <ErrorMessage message={actionError} />}
      {renderActions()}
      {isOpen && !canRun && (
        <p className="text-sm text-gray-600">
          At least two bots must enter before you can run the round.
        </p>
      )}
    </li>
  );
}


function Organizer({ user }: { user: SessionUser }) {
  const [createdCount, setCreatedCount] = useState(0);

  function loadTournaments() {
    return findTournaments({ organizer: user._id });
  }

  const { data: tournaments, error, reload } = useLoad(
    user._id,
    loadTournaments,
  );

  async function onCreate(input: TournamentInput) {
    await createTournament(user._id, input);
    setCreatedCount(createdCount + 1);
    reload();
  }

  function renderTournament(tournament: Tournament) {
    return (
      <TournamentCard
        key={tournament._id}
        tournament={tournament}
        onChanged={reload}
      />
    );
  }

  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <h1 className="text-3xl font-bold">Organizer</h1>
      <section className="flex max-w-2xl flex-col gap-3 rounded-xl border border-gray-900 p-4">
        <h2 className="text-xl font-semibold">Create a tournament</h2>
        {/* a new key clears the form after each create */}
        <TournamentForm
          key={createdCount}
          idPrefix="new"
          initial={EMPTY_FORM}
          submitLabel="Create tournament"
          onSubmit={onCreate}
        />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Your tournaments</h2>
        <p className="text-gray-700">
          Players enter their bots while a tournament is open. &quot;Run
          round&quot; plays every bot against every other bot once and closes
          the tournament.
        </p>
        {error && <ErrorMessage message={error} />}
        {!error && !tournaments && <Loading what="your tournaments" />}
        {tournaments && tournaments.length === 0 && (
          <p className="text-gray-700">
            You haven&apos;t created a tournament yet.
          </p>
        )}
        {tournaments && (
          <ul className="flex flex-col gap-4">
            {tournaments.map(renderTournament)}
          </ul>
        )}
      </section>
    </div>
  );
}


function OrganizerView() {
  const { user } = useSession();

  return (
    <RequireSignIn role="organizer">
      {user && <Organizer user={user} />}
    </RequireSignIn>
  );
}

export default OrganizerView;
