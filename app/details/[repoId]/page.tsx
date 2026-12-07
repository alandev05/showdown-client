import { Suspense } from "react";
import { connection } from "next/server";
import DetailsView from "./DetailsView";


// cached repo name for title
async function repoFullName(repoId: string): Promise<string | null> {
  "use cache";

  try {
    const response = await fetch(
      `https://api.github.com/repositories/${Number(repoId)}`,
      {
        headers: { Accept: "application/vnd.github+json" },
      },
    );

    if (!response.ok) {
      return null;
    }

    const repo = (await response.json()) as { full_name?: string };
    return repo.full_name ?? null;
  } catch {
    return null;
  }
}


async function generateMetadata({
  params,
}: PageProps<"/details/[repoId]">) {
  const { repoId } = await params;
  const name = await repoFullName(repoId);
  return { title: name ? `${name} · Showdown` : "Details · Showdown" };
}


// render per request
async function Connection() {
  await connection();
  return null;
}


function Page() {
  return (
    <>
      <Suspense fallback={<p>Loading…</p>}>
        <DetailsView />
      </Suspense>
      <Suspense fallback={null}>
        <Connection />
      </Suspense>
    </>
  );
}

export { generateMetadata };
export default Page;
