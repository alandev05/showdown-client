import { Suspense } from "react";
import TournamentView from "./TournamentView";

const metadata = { title: "Tournament · Showdown" };


function Page() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <TournamentView />
    </Suspense>
  );
}

export { metadata };
export default Page;
