const metadata = { title: "Privacy policy · Showdown" };


function Page() {
  return (
    <article className="flex max-w-2xl flex-col gap-4">
      <h1 className="text-3xl font-bold">Privacy policy</h1>
      <p>This page says what Showdown stores and why.</p>
      <h2 className="text-xl font-semibold">What we store</h2>
      <ul className="list-disc pl-6">
        <li>
          Your account: username, a hashed password, name, email, phone, and
          your role&apos;s details.
        </li>
        <li>
          What you do here: bots you enter, tournaments you run, repos you star.
        </li>
        <li>A session cookie that keeps you signed in.</li>
      </ul>
      <h2 className="text-xl font-semibold">Who can see it</h2>
      <p>
        Your email and phone are shown only to you. Everything else on your
        profile is public.
      </p>
      <h2 className="text-xl font-semibold">GitHub</h2>
      <p>
        Search and repo details come from GitHub&apos;s public API. We store
        only a starred repo&apos;s id and name.
      </p>
    </article>
  );
}

export { metadata };
export default Page;
