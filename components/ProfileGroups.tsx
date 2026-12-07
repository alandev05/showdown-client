"use client";

import { findOwned } from "@/lib/apiClient";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Bot, Tournament, User } from "@/lib/types";
import useLoad from "@/lib/useLoad";
import BotRow from "./BotRow";
import CardLink from "./CardLink";
import StatusBadge from "./StatusBadge";
import { ErrorMessage, Loading } from "./LoadState";


function ProfileGroups({ user }: { user: User }) {
  const isPlayer = user.role === "player";

  function loadOwned() {
    return findOwned(user._id, user.role);
  }

  const { data: owned, error } = useLoad(user._id, loadOwned);

  function renderBot(bot: Bot) {
    return <BotRow key={bot._id} bot={bot} />;
  }

  function renderTournament(tournament: Tournament) {
    return (
      <CardLink
        key={tournament._id}
        href={`/tournaments/${tournament._id}`}
        title={tournament.name}
      >
        <StatusBadge status={tournament.status} />
        <span className="tabular-nums text-sm text-gray-700">
          {formatCurrency(tournament.prizePool)}
        </span>
      </CardLink>
    );
  }

  function renderStar(star: User["starred"][number]) {
    return (
      <CardLink
        key={star.repoId}
        href={`/details/${star.repoId}`}
        title={star.fullName}
      >
        <span className="text-sm text-gray-700">
          Starred {formatDate(star.createdAt)}
        </span>
      </CardLink>
    );
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">
          {isPlayer ? "Bots" : "Tournaments"}
        </h2>
        {error && <ErrorMessage message={error} />}
        {!error && !owned && (
          <Loading what={isPlayer ? "bots" : "tournaments"} />
        )}
        {owned && isPlayer && owned.bots.length === 0 && (
          <p className="text-gray-700">No bots entered yet.</p>
        )}
        {owned && !isPlayer && owned.tournaments.length === 0 && (
          <p className="text-gray-700">No tournaments yet.</p>
        )}
        {owned && isPlayer && (
          <ul className="flex flex-col gap-2">{owned.bots.map(renderBot)}</ul>
        )}
        {owned && !isPlayer && (
          <ul className="flex flex-col gap-2">
            {owned.tournaments.map(renderTournament)}
          </ul>
        )}
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Starred repos</h2>
        {user.starred.length === 0 && (
          <p className="text-gray-700">No starred repos yet.</p>
        )}
        <ul className="flex flex-col gap-2">{user.starred.map(renderStar)}</ul>
      </section>
    </div>
  );
}

export default ProfileGroups;
