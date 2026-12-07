import { Suspense } from "react";
import PublicProfileView from "./PublicProfileView";

const metadata = { title: "Profile · Showdown" };


function Page() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <PublicProfileView />
    </Suspense>
  );
}

export { metadata };
export default Page;
