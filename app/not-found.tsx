import Link from "next/link";


function NotFound() {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p>
        <Link href="/" className="underline">
          Go to the home page
        </Link>{" "}
        or{" "}
        <Link href="/search" className="underline">
          search for a bot
        </Link>
        .
      </p>
    </div>
  );
}

export default NotFound;
