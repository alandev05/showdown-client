import { Suspense } from "react";
import LoginView from "./LoginView";

const metadata = { title: "Sign in · Showdown" };


function Page() {
  return (
    <Suspense fallback={null}>
      <LoginView />
    </Suspense>
  );
}

export { metadata };
export default Page;
