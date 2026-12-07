import { Suspense } from "react";
import RegisterView from "./RegisterView";

const metadata = { title: "Create an account · Showdown" };


function Page() {
  return (
    <Suspense fallback={null}>
      <RegisterView />
    </Suspense>
  );
}

export { metadata };
export default Page;
