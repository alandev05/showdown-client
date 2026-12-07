"use client";

import Link from "next/link";
import { useState } from "react";
import RequireSignIn from "@/components/RequireSignIn";
import StatusBadge from "@/components/StatusBadge";
import { ErrorMessage, Loading } from "@/components/LoadState";
import {
  deleteBot,
  enterTournament,
  errorMessage,
  findBots,
  findTournaments,
  withdrawFromTournament,
} from "@/lib/apiClient";
import { formatCurrency, plural } from "@/lib/format";
import { useSession } from "@/lib/session";
import {
  DANGER_BUTTON,
  DANGER_OUTLINE_BUTTON,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "@/lib/styles";
import type { Bot, SessionUser, Tournament } from "@/lib/types";
import useLoad from "@/lib/useLoad";

interface BotCardProps {
  bot: Bot;
  openTournaments: Tournament[];
  busy: boolean;
  run: (action: () => Promise<unknown>) => void;
}


function BotCard({ bot, openTournaments, busy, run }: BotCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function askToDelete() {
    setConfirmingDelete(true);
  }

  function cancelDelete() {
    setConfirmingDelete(false);
  }

  async function removeBot() {
    await deleteBot(bot._id);
  }

  function confirmDelete() {
    run(removeBot);
  }

  function renderTournament(tournament: Tournament) {
    const entered = tournament.entries.includes(bot._id);
    const buttonClass = entered ? SECONDARY_BUTTON : PRIMARY_BUTTON;

    async function toggleEntry() {
      if (entered) {
        await withdrawFromTournament(tournament._id, bot._id);
        return;
      }

      await enterTournament(tournament._id, bot._id);
    }

    function onClick() {
      run(toggleEntry);
    }

    return (
      <li key={tournament._id} className="flex flex-wrap items-center gap-3">
        <Link
          href={`/tournaments/${tournament._id}`}
          className="min-w-0 flex-1 truncate underline"
          title={tournament.name}
        >
          {tournament.name}
        </Link>
        <span className="tabular-nums text-sm text-gray-700">
          {formatCurrency(tournament.prizePool)}
        </span>
        {entered && <StatusBadge status="entered" label="Entered" />}
        <button onClick={onClick} disabled={busy} className={buttonClass}>
          {entered ? "Withdraw" : "Enter"}
        </button>
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/details/${bot.repoId}`}
          className="min-w-0 flex-1 truncate text-lg font-semibold underline"
          title={bot.fullName}
        >
          {bot.fullName}
        </Link>
        {bot.status === "failed" && <StatusBadge status="failed" />}
        <span className="tabular-nums text-sm text-gray-700">
          {plural(bot.tournaments, "tournament")} entered
        </span>
      </div>
      {bot.status === "failed" && (
        <p className="text-red-800">
          This bot failed its test match, so it can&apos;t enter tournaments.
          Fix its <code>bot.js</code> following the{" "}
          <Link href="/bot-format" className="underline">
            bot format
          </Link>
          , delete it here, and enter it again.
        </p>
      )}
      {bot.status === "ready" && (
        <div className="flex flex-col gap-2">
          <h3 className="font-semibold">Open tournaments</h3>
          {openTournaments.length === 0 ? (
            <p className="text-gray-700">No tournaments are open right now.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {openTournaments.map(renderTournament)}
            </ul>
          )}
        </div>
      )}
      {confirmingDelete ? (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-lg bg-red-50 p-3"
        >
          <p className="flex-1">
            Delete {bot.fullName}? It will be withdrawn from open tournaments.
            Its past results stay.
          </p>
          <button
            onClick={confirmDelete}
            disabled={busy}
            className={DANGER_BUTTON}
          >
            Delete
          </button>
          <button onClick={cancelDelete} className={SECONDARY_BUTTON}>
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={askToDelete}
          className={`${DANGER_OUTLINE_BUTTON} self-start`}
        >
          Delete bot
        </button>
      )}
    </li>
  );
}


function MyBots({ user }: { user: SessionUser }) {
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function loadBots() {
    const [bots, openTournaments] = await Promise.all([
      findBots({ owner: user._id }),
      findTournaments({ status: "open" }),
    ]);

    return { bots, openTournaments };
  }

  const { data, error, reload } = useLoad(user._id, loadBots);

  // run action and reload
  async function run(action: () => Promise<unknown>) {
    setActionError(null);
    setBusy(true);

    try {
      await action();
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }

    setBusy(false);
  }

  function renderBot(bot: Bot) {
    return (
      <BotCard
        key={bot._id}
        bot={bot}
        openTournaments={data?.openTournaments ?? []}
        busy={busy}
        run={run}
      />
    );
  }

  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <h1 className="text-3xl font-bold">My bots</h1>
      <p>
        To add a bot,{" "}
        <Link href="/search" className="underline">
          search for its repo
        </Link>{" "}
        and choose &quot;Enter this bot&quot;. It needs a <code>bot.js</code>{" "}
        that follows the{" "}
        <Link href="/bot-format" className="underline">
          bot format
        </Link>
        .
      </p>
      {actionError && <ErrorMessage message={actionError} />}
      {error && <ErrorMessage message={error} />}
      {!error && !data && <Loading what="your bots" />}
      {data && data.bots.length === 0 && (
        <p className="text-gray-700">You haven&apos;t entered any bots yet.</p>
      )}
      {data && (
        <ul className="flex flex-col gap-4">{data.bots.map(renderBot)}</ul>
      )}
    </div>
  );
}


function BotsView() {
  const { user } = useSession();

  return (
    <RequireSignIn role="player">
      {user && <MyBots user={user} />}
    </RequireSignIn>
  );
}

export default BotsView;
