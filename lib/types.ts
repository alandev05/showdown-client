type Role = "player" | "organizer";

interface SessionUser {
  _id: string;
  username: string;
  role: Role;
}

interface Star {
  repoId: number;
  fullName: string;
  createdAt: string;
}

interface User {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  role: Role;
  githubHandle?: string;
  organization?: string;
  starred: Star[];
  createdAt: string;
}

interface StarredBy {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  role: Role;
}

type BotStatus = "pending" | "ready" | "failed";

interface Bot {
  _id: string;
  repoId: number;
  fullName: string;
  owner: string;
  status: BotStatus;
  failReason?: string;
  tournaments: number;
  createdAt: string;
}

interface BotSummary {
  _id: string;
  repoId: number;
  fullName: string;
}

interface Match {
  botA: string;
  botB: string;
  chipsA: number;
  chipsB: number;
  hands: number;
  playedAt: string;
}

interface BotResult {
  tournamentId: string;
  tournamentName: string;
  status: "open" | "complete";
  place: number | null;
  sharedPlace: boolean;
  entrants: number;
  completedAt: string | null;
}

interface Tournament {
  _id: string;
  name: string;
  organizer: string;
  handsPerMatch: number;
  prizePool: number;
  status: "open" | "complete";
  entries: string[];
  winner?: BotSummary | null;
  createdAt: string;
  completedAt?: string;
}

interface Standing {
  place: number;
  bot: BotSummary & { owner: string };
  chips: number;
  deleted?: boolean;
}

interface TournamentDetail extends Omit<
  Tournament,
  "organizer" | "entries"
> {
  organizer: { _id: string; username: string; organization?: string };
  entries: (BotSummary & { owner: string; status: BotStatus })[];
  matches: Match[];
  standings: Standing[];
}

interface Owned {
  bots: Bot[];
  tournaments: Tournament[];
}

interface TournamentInput {
  name: string;
  handsPerMatch: number;
  prizePool: number;
}

interface GitHubRepo {
  id: number;
  full_name: string;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  updated_at: string;
  owner: { login: string; avatar_url: string };
}

export type {
  Role,
  SessionUser,
  Star,
  User,
  StarredBy,
  BotStatus,
  Bot,
  BotSummary,
  Match,
  BotResult,
  Tournament,
  Standing,
  TournamentDetail,
  Owned,
  TournamentInput,
  GitHubRepo,
};
