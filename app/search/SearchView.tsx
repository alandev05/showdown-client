"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { findBots, getUser } from "@/lib/apiClient";
import { searchRepos } from "@/lib/githubClient";
import { formatCount, formatDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import { PRIMARY_BUTTON } from "@/lib/styles";
import type { GitHubRepo, Star } from "@/lib/types";
import useLoad from "@/lib/useLoad";
import { withParam } from "@/lib/urls";
import StatusBadge from "@/components/StatusBadge";
import { ErrorMessage, Loading } from "@/components/LoadState";

interface Results {
  repos: GitHubRepo[];
  total: number;
  entered: Set<number>;
}


function getId(repo: GitHubRepo) {
  return repo.id;
}


function getRepoId(bot: { repoId: number }) {
  return bot.repoId;
}


// github repos marked with the ones already entered
async function searchWithEntered(criteria: string): Promise<Results | null> {
  if (!criteria) {
    return null;
  }

  const found = await searchRepos(criteria);
  const ids = found.items.map(getId);
  const bots = ids.length > 0 ? await findBots({ repoIds: ids }) : [];

  return {
    repos: found.items,
    total: found.total_count,
    entered: new Set(bots.map(getRepoId)),
  };
}


function resultSummary(results: Results, criteria: string) {
  const summary = `${formatCount(results.total)} repos match "${criteria}"`;

  if (results.total > results.repos.length) {
    return `${summary}, showing the top ${results.repos.length}.`;
  }

  return `${summary}.`;
}


function ResultCard({
  repo,
  entered,
  criteria,
}: {
  repo: GitHubRepo;
  entered: boolean;
  criteria: string;
}) {
  return (
    <li>
      <Link
        href={withParam(`/details/${repo.id}`, "criteria", criteria)}
        className="flex gap-4 rounded-xl border border-gray-200 p-4 hover:bg-gray-50"
      >
        <Image
          src={repo.owner.avatar_url}
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded-full"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate font-semibold" title={repo.full_name}>
              {repo.full_name}
            </span>
            {entered && <StatusBadge status="entered" label="Entered" />}
          </div>
          {repo.description && (
            <p className="line-clamp-2 text-sm text-gray-700">
              {repo.description}
            </p>
          )}
          <p className="flex flex-wrap gap-x-3 text-sm text-gray-600">
            <span>★ {formatCount(repo.stargazers_count)}</span>
            <span>Updated {formatDate(repo.updated_at)}</span>
            {repo.language && <span>{repo.language}</span>}
          </p>
        </div>
      </Link>
    </li>
  );
}


function StarredRepos({ userId }: { userId: string }) {
  async function loadStars() {
    const user = await getUser(userId);
    return user.starred;
  }

  const { data: stars } = useLoad(userId, loadStars);

  if (!stars) {
    return null;
  }

  function renderStar(star: Star) {
    return (
      <li key={star.repoId}>
        <Link
          href={`/details/${star.repoId}`}
          className="block truncate rounded-lg border border-gray-200 p-3 font-semibold hover:bg-gray-50"
          title={star.fullName}
        >
          ★ {star.fullName}
        </Link>
      </li>
    );
  }

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xl font-semibold">Your starred repos</h2>
      {stars.length === 0 ? (
        <p className="text-gray-700">
          Star a repo on its details page to keep it here.
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {stars.map(renderStar)}
        </ul>
      )}
    </section>
  );
}


function SearchView() {
  const router = useRouter();
  const { user } = useSession();
  const criteria = useSearchParams().get("criteria") ?? "";
  const [text, setText] = useState(criteria);

  function loadResults() {
    return searchWithEntered(criteria);
  }

  const { data: results, error } = useLoad(criteria, loadResults);

  function onTextChange(e: React.ChangeEvent<HTMLInputElement>) {
    setText(e.target.value);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push(withParam("/search", "criteria", text.trim()));
  }

  function renderResult(repo: GitHubRepo) {
    return (
      <ResultCard
        key={repo.id}
        repo={repo}
        entered={results?.entered.has(repo.id) ?? false}
        criteria={criteria}
      />
    );
  }

  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <h1 className="text-3xl font-bold">Search GitHub for bots</h1>
      <form onSubmit={onSubmit} role="search" className="flex flex-wrap gap-2">
        <label htmlFor="criteria" className="sr-only">
          Search repositories
        </label>
        <input
          id="criteria"
          value={text}
          onChange={onTextChange}
          placeholder="e.g. kuhn poker bot"
          className="min-w-0 flex-1 rounded-lg border border-gray-900 p-3"
        />
        <button type="submit" className={PRIMARY_BUTTON}>
          Search
        </button>
      </form>
      {!criteria && (
        <p className="text-gray-700">
          Search public GitHub repositories. A repo can be entered as a bot if
          it has a <code>bot.js</code> at its root (see the{" "}
          <Link href="/bot-format" className="underline">
            bot format
          </Link>
          ).
        </p>
      )}
      {!criteria && user && <StarredRepos userId={user._id} />}
      {criteria && error && <ErrorMessage message={error} />}
      {criteria && !error && !results && <Loading what="results" />}
      {results && (
        <>
          <p className="text-gray-700">{resultSummary(results, criteria)}</p>
          {results.repos.length === 0 ? (
            <p>No repos found. Try other words.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {results.repos.map(renderResult)}
            </ul>
          )}
        </>
      )}
    </div>
  );
}


export default SearchView;
