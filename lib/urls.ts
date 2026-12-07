// add a query param when the value is set
function withParam(path: string, name: string, value: string | null) {
  if (!value) {
    return path;
  }

  return `${path}?${name}=${encodeURIComponent(value)}`;
}

export { withParam };
