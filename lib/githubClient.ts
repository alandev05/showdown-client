import axios from "axios";
import type { GitHubRepo } from "./types";

const github = axios.create({
  baseURL: "https://api.github.com",
  headers: { Accept: "application/vnd.github+json" },
});


async function searchRepos(criteria: string) {
  const response = await github.get<{
    total_count: number;
    items: GitHubRepo[];
  }>("/search/repositories", {
    params: { q: criteria, per_page: 20 },
  });

  return response.data;
}


async function getRepo(repoId: number) {
  const response = await github.get<GitHubRepo>(`/repositories/${repoId}`);

  return response.data;
}

export { searchRepos, getRepo };
