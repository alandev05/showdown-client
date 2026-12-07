import { Suspense } from "react";
import SearchView from "./SearchView";

const metadata = { title: "Search · Showdown" };


function Page() {
  return (
    <Suspense fallback={null}>
      <SearchView />
    </Suspense>
  );
}

export { metadata };
export default Page;
