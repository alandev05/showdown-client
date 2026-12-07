"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  enterBot,
  errorMessage,
  findBots,
  getBotResults,
  getRepoStars,
  getUser,
  starRepo,
  unstarRepo,
} from "@/lib/apiClient";
import { getRepo } from "@/lib/githubClient";
import { formatCount, formatDate, ordinal, plural } from "@/lib/format";
import { useSession } from "@/lib/session";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/lib/styles";
import type { BotResult, StarredBy } from "@/lib/types";
import useLoad from "@/lib/useLoad";
import { withParam } from "@/lib/urls";
import StatusBadge from "@/components/StatusBadge";
import { ErrorMessage, Loading } from "@/components/LoadState";


// repo with its bot owner results and stars
async function loadDetails(repoId: number) {
  const repo = await getRepo(repoId);
  const [bots, starredBy] = await Promise.all([
    findBots({ repoId }),
    getRepoStars(repoId),
  ]);
  const bot = bots[0] ?? null;

  if (!bot) {
    return { repo, bot, owner: null, results: [], starredBy };
  }

  const [owner, results] = await Promise.all([
    getUser(bot.owner),
    getBotResults(bot._id),
  ]);

  return { repo, bot, owner, results, starredBy };
}


function DetailsView() {
  const { repoId } = useParams<{ repoId: string }>();
  const criteria = useSearchParams().get("criteria");
  const searchHref = withParam("/search", "criteria", criteria);
  const detailsHref = withParam(`/details/${repoId}`, "criteria", criteria);
  const router = useRouter();
  const { user } = useSession();
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function loadThisRepo() {
    return loadDetails(Number(repoId));
  }

  const { data: details, error, reload } = useLoad(repoId, loadThisRepo);

  function isMe(person: StarredBy) {
    return person._id === user?._id;
  }

  function isStarredByMe() {
    if (!user || !details) {
      return false;
    }

    return details.starredBy.some(isMe);
  }

  const isStarred = isStarredByMe();

  // run action and reload or send to sign in
  async function run(action: () => Promise<unknown>) {
    if (!user) {
      router.push(withParam("/login", "next", detailsHref));
      return;
    }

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

  async function toggleStar() {
    if (!user || !details) {
      return;
    }

    if (isStarred) {
      await unstarRepo(user._id, details.repo.id);
      return;
    }

    await starRepo(user._id, details.repo.id, details.repo.full_name);
  }

  async function enterThisBot() {
    if (user) {
      await enterBot(user._id, Number(repoId));
    }
  }

  function onStarClick() {
    run(toggleStar);
  }

  function onEnterClick() {
    run(enterThisBot);
  }

  function enterButtonLabel() {
    if (busy) {
      return "Testing the bot…";
    }

    if (!user) {
      return "Sign in to enter this bot";
    }

    return "Enter this bot";
  }

  function placeText(result: BotResult) {
    if (result.place === null) {
      return "Not played yet";
    }

    const shared = result.sharedPlace ? " (shared)" : "";
    return `${ordinal(result.place)} of ${result.entrants}${shared}`;
  }

  function renderResult(result: BotResult) {
    const placeClass = result.place === null ? "text-gray-600" : "font-semibold";

    return (
      <tr key={result.tournamentId} className="border-t border-gray-200">
        <td
          className="max-w-64 truncate py-2 pr-4"
          title={result.tournamentName}
        >
          <Link
            href={`/tournaments/${result.tournamentId}`}
            className="underline"
          >
            {result.tournamentName}
          </Link>
        </td>
        <td className={`py-2 pr-4 ${placeClass}`}>
          {placeText(result)}
        </td>
        <td className="py-2">
          {result.completedAt ? formatDate(result.completedAt) : "Open"}
        </td>
      </tr>
    );
  }

  function renderOwner() {
    if (!details?.owner) {
      return "a deleted user";
    }

    return (
      <Link href={`/profile/${details.owner._id}`} className="underline">
        {details.owner.username}
      </Link>
    );
  }

  function renderStarredBy(person: StarredBy) {
    return (
      <li key={person._id}>
        <Link href={`/profile/${person._id}`} className="underline">
          {person.username}
        </Link>
        <span className="text-sm text-gray-600"> ({person.role})</span>
      </li>
    );
  }

  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href={searchHref} className="underline">
          {criteria ? `Search: ${criteria}` : "Search"}
        </Link>{" "}
        › {details ? details.repo.full_name : `Repo ${repoId}`}
      </nav>
      {error && (
        <div className="flex flex-col gap-2">
          <ErrorMessage message={error} />
          <p>
            <Link href={searchHref} className="underline">
              Back to search
            </Link>
          </p>
        </div>
      )}
      {!error && !details && <Loading what="this repo" />}
      {details && (
        <>
          <header className="flex flex-wrap items-start gap-4">
            <Image
              src={details.repo.owner.avatar_url}
              alt=""
              width={56}
              height={56}
              className="h-14 w-14 rounded-full"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h1 className="break-words text-3xl font-bold">
                {details.repo.full_name}
              </h1>
              {details.repo.description && (
                <p className="text-gray-700">{details.repo.description}</p>
              )}
              <p className="flex flex-wrap gap-x-3 text-sm text-gray-600">
                <span>
                  ★ {formatCount(details.repo.stargazers_count)} on GitHub
                </span>
                <span>Updated {formatDate(details.repo.updated_at)}</span>
                <a
                  href={details.repo.html_url}
                  className="underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  View on GitHub
                </a>
              </p>
            </div>
            <button
              onClick={onStarClick}
              disabled={busy}
              aria-pressed={isStarred}
              className={SECONDARY_BUTTON}
            >
              {isStarred ? "★ Starred" : "☆ Star"}
            </button>
          </header>
          {actionError && <ErrorMessage message={actionError} />}
          <section className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4">
            <h2 className="text-xl font-semibold">In the arena</h2>
            {details.bot ? (
              <>
                <p className="flex flex-wrap items-center gap-2">
                  {details.bot.status === "failed" && (
                    <StatusBadge status="failed" />
                  )}
                  <span>
                    Entered in {plural(details.bot.tournaments, "tournament")}.
                  </span>
                </p>
                <p>
                  Entered by {renderOwner()} on{" "}
                  {formatDate(details.bot.createdAt)}.
                </p>
                {details.bot.status === "failed" && (
                  <p className="text-red-800">
                    {details.bot.failReason ??
                      "This bot failed its test match."}{" "}
                    Check it follows the{" "}
                    <Link href="/bot-format" className="underline">
                      bot format
                    </Link>
                    .
                  </p>
                )}
                {details.bot.status === "ready" &&
                  user?._id === details.bot.owner && (
                    <p>
                      <Link href="/bots" className="underline">
                        Enter it in a tournament
                      </Link>
                    </p>
                  )}
              </>
            ) : (
              <>
                <p>This repo hasn&apos;t been entered as a bot.</p>
                {(!user || user.role === "player") && (
                  <div>
                    <button
                      onClick={onEnterClick}
                      disabled={busy}
                      className={PRIMARY_BUTTON}
                    >
                      {enterButtonLabel()}
                    </button>
                    <p className="mt-2 text-sm text-gray-600">
                      The repo needs a <code>bot.js</code> at its root (
                      <Link href="/bot-format" className="underline">
                        bot format
                      </Link>
                      ). It plays a short test match first.
                    </p>
                  </div>
                )}
                {user?.role === "organizer" && (
                  <p className="text-sm text-gray-600">
                    Players enter bots; organizers run tournaments.
                  </p>
                )}
              </>
            )}
          </section>
          {details.bot && (
            <section className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold">Tournament results</h2>
              {details.results.length === 0 ? (
                <p className="text-gray-700">
                  This bot hasn&apos;t entered a tournament yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr>
                        <th className="py-2 pr-4">Tournament</th>
                        <th className="py-2 pr-4">Place</th>
                        <th className="py-2">Played</th>
                      </tr>
                    </thead>
                    <tbody>{details.results.map(renderResult)}</tbody>
                  </table>
                </div>
              )}
            </section>
          )}
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">Starred by</h2>
            {details.starredBy.length === 0 ? (
              <p className="text-gray-700">
                Nobody has starred this repo here yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {details.starredBy.map(renderStarredBy)}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default DetailsView;
