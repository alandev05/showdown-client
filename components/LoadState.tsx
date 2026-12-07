function Loading({ what }: { what: string }) {
  return <p className="text-gray-600">Loading {what}…</p>;
}


function ErrorMessage({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-red-700 bg-red-50 p-3 text-red-900"
    >
      {message}
    </p>
  );
}

export { Loading, ErrorMessage };
