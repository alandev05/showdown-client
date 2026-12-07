"use client";

import Link from "next/link";
import {
  findBots,
  findOwned,
  findTournaments,
} from "@/lib/apiClient";
import { formatCurrency, formatDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/lib/styles";
import type { Bot, SessionUser, Tournament } from "@/lib/types";
import useLoad from "@/lib/useLoad";
import BotRow from "@/components/BotRow";
import CardLink from "@/components/CardLink";
import { ErrorMessage, Loading } from "@/components/LoadState";


// entries while open then the winner
function tournamentSummary(tournament: Tournament) {
  if (tournament.status === "open") {
    return `${tournament.entries.length} entered`;
  }

  if (tournament.winner) {
    return `Won by ${tournament.winner.fullName}`;
  }

  return "Tied";
}


function TournamentRow({ tournament }: { tournament: Tournament }) {
  const summary = tournamentSummary(tournament);

  return (
    <CardLink href={`/tournaments/${tournament._id}`} title={tournament.name}>
      <span className="truncate text-sm text-gray-700" title={summary}>
        {summary}
      </span>
      <span className="tabular-nums text-sm text-gray-700">
        {formatCurrency(tournament.prizePool)}
      </span>
      {tournament.completedAt && (
        <span className="text-sm text-gray-700">
          {formatDate(tournament.completedAt)}
        </span>
      )}
    </CardLink>
  );
}


function renderBotRow(bot: Bot) {
  return <BotRow key={bot._id} bot={bot} />;
}


function renderTournamentRow(tournament: Tournament) {
  return <TournamentRow key={tournament._id} tournament={tournament} />;
}


function Feed({
  title,
  emptyText,
  isEmpty,
  children,
}: {
  title: string;
  emptyText: string;
  isEmpty: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      {isEmpty ? (
        <p className="text-gray-700">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-2">{children}</ul>
      )}
    </section>
  );
}


function YourSection({ user }: { user: SessionUser }) {
  function loadOwned() {
    return findOwned(user._id, user.role);
  }

  const { data: owned, error } = useLoad(user._id, loadOwned);

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-gray-900 p-4">
      {error && <ErrorMessage message={error} />}
      {!error && !owned && <Loading what="your latest activity" />}
      {owned && user.role === "player" && (
        <>
          <h2 className="text-xl font-semibold">Your bots</h2>
          {owned.bots.length === 0 ? (
            <p>
              You haven&apos;t entered a bot yet.{" "}
              <Link href="/search" className="underline">
                Find your repo
              </Link>{" "}
              and choose &quot;Enter this bot&quot;.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {owned.bots.map(renderBotRow)}
            </ul>
          )}
          <Link href="/bots" className="underline">
            Manage your bots and enter tournaments
          </Link>
        </>
      )}
      {owned && user.role === "organizer" && (
        <>
          <h2 className="text-xl font-semibold">Your tournaments</h2>
          {owned.tournaments.length === 0 ? (
            <p>You haven&apos;t created a tournament yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {owned.tournaments.map(renderTournamentRow)}
            </ul>
          )}
          <Link href="/organizer" className="underline">
            Create a tournament or run a round
          </Link>
        </>
      )}
    </section>
  );
}


async function loadArena() {
  const [newestBots, openTournaments, recentResults] = await Promise.all([
    findBots({ sort: "newest", limit: 5 }),
    findTournaments({ status: "open", limit: 5 }),
    findTournaments({ status: "complete", sort: "recent", limit: 5 }),
  ]);

  return { newestBots, openTournaments, recentResults };
}


function HomeView() {
  const { user } = useSession();
  const { data: arena, error } = useLoad("arena", loadArena);

  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">
          Enter a poker bot from GitHub and watch it play
        </h1>
        <p className="text-gray-700">
          Showdown runs round-robin tournaments of heads-up Kuhn poker between
          bots that live in public GitHub repos. Write a <code>bot.js</code>,
          find its repo, and enter it.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/bot-format"
            className={`${PRIMARY_BUTTON} flex items-center`}
          >
            How to write a bot
          </Link>
          <Link href="/search" className={`${SECONDARY_BUTTON} flex items-center`}>
            Find your repo
          </Link>
        </div>
      </header>
      {user && <YourSection user={user} />}
      {error && <ErrorMessage message={error} />}
      {!error && !arena && <Loading what="the arena" />}
      {arena && (
        <div className="grid gap-8 lg:grid-cols-3">
          <Feed
            title="Newest bots"
            emptyText="No bots yet."
            isEmpty={arena.newestBots.length === 0}
          >
            {arena.newestBots.map(renderBotRow)}
          </Feed>
          <Feed
            title="Open tournaments"
            emptyText="No open tournaments."
            isEmpty={arena.openTournaments.length === 0}
          >
            {arena.openTournaments.map(renderTournamentRow)}
          </Feed>
          <Feed
            title="Recent results"
            emptyText="No tournaments played yet."
            isEmpty={arena.recentResults.length === 0}
          >
            {arena.recentResults.map(renderTournamentRow)}
          </Feed>
        </div>
      )}
    </div>
  );
}

export default HomeView;
