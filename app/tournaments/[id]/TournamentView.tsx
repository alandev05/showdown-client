"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import { ErrorMessage, Loading } from "@/components/LoadState";
import { getTournament } from "@/lib/apiClient";
import {
  formatChips,
  formatCount,
  formatCurrency,
  formatDate,
} from "@/lib/format";
import { useSession } from "@/lib/session";
import type { Match, Standing, TournamentDetail } from "@/lib/types";
import useLoad from "@/lib/useLoad";

interface BotRef {
  repoId: number;
  fullName: string;
  deleted: boolean;
}


function renderBotName(bot: BotRef | null) {
  if (!bot) {
    return <span className="text-gray-600">Deleted bot</span>;
  }

  if (bot.deleted) {
    return (
      <span>
        {bot.fullName} <span className="text-gray-600">(deleted)</span>
      </span>
    );
  }

  return (
    <Link href={`/details/${bot.repoId}`} className="underline">
      {bot.fullName}
    </Link>
  );
}


// count from standings once played
function countBots(tournament: TournamentDetail) {
  if (tournament.status === "complete") {
    return tournament.standings.length;
  }

  return tournament.entries.length;
}


function TournamentView() {
  const { id } = useParams<{ id: string }>();
  const { user } = useSession();

  function loadTournament() {
    return getTournament(id);
  }

  const { data: tournament, error } = useLoad(id, loadTournament);

  // bot from entries or standings
  function findBot(botId: string): BotRef | null {
    for (const entry of tournament?.entries ?? []) {
      if (entry._id === botId) {
        return {
          repoId: entry.repoId,
          fullName: entry.fullName,
          deleted: false,
        };
      }
    }

    for (const row of tournament?.standings ?? []) {
      if (row.bot._id === botId) {
        return {
          repoId: row.bot.repoId,
          fullName: row.bot.fullName,
          deleted: true,
        };
      }
    }

    return null;
  }

  function renderStanding(row: Standing) {
    return (
      <tr key={row.bot._id} className="border-t border-gray-200">
        <td className="py-2 pr-4 text-right tabular-nums">{row.place}</td>
        <td className="max-w-64 truncate py-2 pr-4" title={row.bot.fullName}>
          {renderBotName({
            repoId: row.bot.repoId,
            fullName: row.bot.fullName,
            deleted: row.deleted ?? false,
          })}
        </td>
        <td className="py-2 text-right tabular-nums">
          {formatChips(row.chips)}
        </td>
      </tr>
    );
  }

  function renderMatch(match: Match, index: number) {
    const a = findBot(match.botA);
    const b = findBot(match.botB);

    return (
      <li
        key={index}
        className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 p-3"
      >
        {renderBotName(a)}
        <span className="tabular-nums">{formatChips(match.chipsA)}</span>
        <span className="text-gray-600">vs</span>
        {renderBotName(b)}
        <span className="tabular-nums">{formatChips(match.chipsB)}</span>
        <span className="text-sm text-gray-600">
          {formatCount(match.hands)} hands
        </span>
      </li>
    );
  }

  function renderEntry(entry: TournamentDetail["entries"][number]) {
    return (
      <li key={entry._id}>
        <Link href={`/details/${entry.repoId}`} className="underline">
          {entry.fullName}
        </Link>
      </li>
    );
  }

  const botCount = tournament ? countBots(tournament) : 0;

  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href="/" className="underline">
          Home
        </Link>{" "}
        › {tournament ? tournament.name : "Tournament"}
      </nav>
      {error && (
        <div className="flex flex-col gap-2">
          <ErrorMessage message={error} />
          <p>
            <Link href="/" className="underline">
              Go to the home page
            </Link>
          </p>
        </div>
      )}
      {!error && !tournament && <Loading what="the tournament" />}
      {tournament && (
        <>
          <header className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="break-words text-3xl font-bold">{tournament.name}</h1>
              <StatusBadge status={tournament.status} />
            </div>
            <p className="flex flex-wrap gap-x-3 text-gray-700">
              <span>
                Run by{" "}
                <Link
                  href={`/profile/${tournament.organizer._id}`}
                  className="underline"
                >
                  {tournament.organizer.username}
                </Link>
                {tournament.organizer.organization && (
                  <> ({tournament.organizer.organization})</>
                )}
              </span>
              <span>Created {formatDate(tournament.createdAt)}</span>
              {tournament.completedAt && (
                <span>Played {formatDate(tournament.completedAt)}</span>
              )}
            </p>
            <dl className="flex flex-wrap gap-6">
              <div>
                <dt className="text-sm text-gray-600">Prize pool</dt>
                <dd className="text-xl font-semibold tabular-nums">
                  {formatCurrency(tournament.prizePool)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Hands per match</dt>
                <dd className="text-xl font-semibold tabular-nums">
                  {formatCount(tournament.handsPerMatch)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Bots entered</dt>
                <dd className="text-xl font-semibold tabular-nums">
                  {botCount}
                </dd>
              </div>
            </dl>
            {tournament.winner && (
              <p className="text-lg">
                Winner:{" "}
                <span className="font-semibold">
                  {renderBotName(findBot(tournament.winner._id))}
                </span>
              </p>
            )}
            {tournament.status === "complete" && !tournament.winner && (
              <p className="text-lg">
                No winner: the top bots finished level on chips.
              </p>
            )}
          </header>
          {tournament.status === "open" && (
            <section className="flex flex-col gap-2 rounded-xl border border-gray-200 p-4">
              <h2 className="text-xl font-semibold">Entries</h2>
              {tournament.entries.length === 0 ? (
                <p className="text-gray-700">No bots have entered yet.</p>
              ) : (
                <ul className="flex list-disc flex-col gap-1 pl-6">
                  {tournament.entries.map(renderEntry)}
                </ul>
              )}
              {user?.role === "player" && (
                <p>
                  <Link href="/bots" className="underline">
                    Enter one of your bots
                  </Link>
                </p>
              )}
              {user?._id === tournament.organizer._id && (
                <p>
                  <Link href="/organizer" className="underline">
                    Run the round from the Organizer page
                  </Link>
                </p>
              )}
            </section>
          )}
          {tournament.status === "complete" && (
            <>
              <section className="flex flex-col gap-3">
                <h2 className="text-xl font-semibold">Standings</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-sm">
                        <th className="py-2 pr-4 text-right">#</th>
                        <th className="py-2 pr-4">Bot</th>
                        <th className="py-2 text-right">Chips</th>
                      </tr>
                    </thead>
                    <tbody>{tournament.standings.map(renderStanding)}</tbody>
                  </table>
                </div>
              </section>
              <section className="flex flex-col gap-3">
                <h2 className="text-xl font-semibold">Matches</h2>
                <ul className="flex flex-col gap-2">
                  {tournament.matches.map(renderMatch)}
                </ul>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default TournamentView;
