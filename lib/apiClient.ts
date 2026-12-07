import axios from "axios";
import type {
  Bot,
  BotResult,
  Role,
  SessionUser,
  StarredBy,
  Owned,
  Tournament,
  TournamentDetail,
  TournamentInput,
  User,
} from "./types";

if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("missing NEXT_PUBLIC_API_URL in env");
}

const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
  withCredentials: true,
});


// message for failed request
function errorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;

    if (data?.error) {
      return data.error;
    }

    if (data?.message) {
      return `github: ${data.message}`;
    }

    if (!err.response) {
      return "server unreachable";
    }

    return err.message;
  }

  return "something went wrong";
}


function fieldErrors(err: unknown): Record<string, string> {
  if (axios.isAxiosError(err) && err.response?.data?.fields) {
    return err.response.data.fields;
  }

  return {};
}

interface RegisterInput {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: Role;
  githubHandle?: string;
  organization?: string;
}


async function register(input: RegisterInput) {
  const response = await http.post<User>("/api/users", input);

  return response.data;
}


async function signIn(username: string, password: string) {
  const response = await http.post<SessionUser>("/api/session", {
    username,
    password,
  });

  return response.data;
}


async function currentUser() {
  try {
    const response = await http.get<SessionUser>("/api/session");
    return response.data;
  } catch {
    return null;
  }
}


async function signOut() {
  await http.delete("/api/session");
}


async function getUser(userId: string) {
  const response = await http.get<User>(`/api/users/${userId}`);

  return response.data;
}


async function updateUser(
  userId: string,
  changes: Partial<RegisterInput>,
) {
  const response = await http.put<User>(`/api/users/${userId}`, changes);

  return response.data;
}


async function starRepo(
  userId: string,
  repoId: number,
  fullName: string,
) {
  const response = await http.put<User>(
    `/api/users/${userId}/stars/${repoId}`,
    { fullName },
  );

  return response.data;
}


async function unstarRepo(userId: string, repoId: number) {
  await http.delete(`/api/users/${userId}/stars/${repoId}`);
}


async function findBots(params: {
  repoId?: number;
  repoIds?: number[];
  owner?: string;
  sort?: "newest";
  limit?: number;
}) {
  const query = { ...params, repoIds: params.repoIds?.join(",") };
  const response = await http.get<Bot[]>("/api/bots", { params: query });

  return response.data;
}


async function enterBot(userId: string, repoId: number) {
  const response = await http.post<Bot>(`/api/users/${userId}/bots`, {
    repoId,
  });

  return response.data;
}


async function deleteBot(botId: string) {
  await http.delete(`/api/bots/${botId}`);
}


async function getBotResults(botId: string) {
  const response = await http.get<BotResult[]>(`/api/bots/${botId}/results`);

  return response.data;
}


async function getRepoStars(repoId: number) {
  const response = await http.get<StarredBy[]>(`/api/repos/${repoId}/stars`);

  return response.data;
}


async function findTournaments(
  params: {
    status?: "open" | "complete";
    organizer?: string;
    sort?: "recent";
    limit?: number;
  } = {},
) {
  const response = await http.get<Tournament[]>("/api/tournaments", { params });

  return response.data;
}


async function getTournament(id: string) {
  const response = await http.get<TournamentDetail>(`/api/tournaments/${id}`);

  return response.data;
}


async function createTournament(
  userId: string,
  input: TournamentInput,
) {
  const response = await http.post<Tournament>(
    `/api/users/${userId}/tournaments`,
    input,
  );

  return response.data;
}


async function updateTournament(
  id: string,
  input: Partial<TournamentInput>,
) {
  const response = await http.put<Tournament>(`/api/tournaments/${id}`, input);

  return response.data;
}


async function deleteTournament(id: string) {
  await http.delete(`/api/tournaments/${id}`);
}


async function enterTournament(id: string, botId: string) {
  const response = await http.put<TournamentDetail>(
    `/api/tournaments/${id}/entries/${botId}`,
  );

  return response.data;
}


async function withdrawFromTournament(id: string, botId: string) {
  await http.delete(`/api/tournaments/${id}/entries/${botId}`);
}


async function runRound(id: string) {
  const response = await http.post<TournamentDetail>(
    `/api/tournaments/${id}/rounds`,
  );

  return response.data;
}


// bots for a player or tournaments for an organizer
async function findOwned(userId: string, role: Role): Promise<Owned> {
  if (role === "player") {
    const bots = await findBots({ owner: userId });
    return { bots, tournaments: [] };
  }

  const tournaments = await findTournaments({ organizer: userId });
  return { bots: [], tournaments };
}

export {
  errorMessage,
  fieldErrors,
  register,
  signIn,
  currentUser,
  signOut,
  getUser,
  updateUser,
  starRepo,
  unstarRepo,
  findBots,
  enterBot,
  deleteBot,
  getBotResults,
  getRepoStars,
  findTournaments,
  getTournament,
  createTournament,
  updateTournament,
  deleteTournament,
  enterTournament,
  withdrawFromTournament,
  runRound,
  findOwned,
};
