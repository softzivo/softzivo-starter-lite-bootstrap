/** The folder the site lives in: "/" or, for example, "/tracker/". */
export const base = new URL("../../../", import.meta.url).pathname;

export class ApiError extends Error {
  constructor(path, status) {
    super(`GET ${path} answered ${status}`);
    this.status = status;
  }
}

/** Reads from the API as the signed-in user. */
export async function getJson(path) {
  const response = await fetch(`${base}api${path}`);
  if (!response.ok) throw new ApiError(path, response.status);
  return response.json();
}

const failed = (message, fields = {}) => ({ data: null, failure: { message, fields } });

/**
 * Sends a change to the API. Returns `data`, its answer, and `failure`, what
 * went wrong or null. `failure.fields` has the messages by field name.
 */
export async function send(method, path, body) {
  let response;
  try {
    response = await fetch(`${base}api${path}`, {
      method,
      headers: body && { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
  } catch {
    return failed("The server can't be reached. Check your connection and try again.");
  }
  if (response.ok) return { data: response.status === 204 ? null : await response.json(), failure: null };

  const problem = await response.json().catch(() => ({}));
  if (problem.errors) {
    const fields = Object.entries(problem.errors).map(([name, messages]) => [name, messages[0]]);
    return failed("Check the marked fields.", Object.fromEntries(fields));
  }
  if (response.status === 401 && !path.startsWith("/auth/")) {
    return failed("Your session has ended. Log in again to continue.");
  }
  if (response.status === 404) {
    return failed("This was already deleted. Reload the page to see what is there now.");
  }
  return failed(
    response.status < 500 && problem.title ? problem.title : "The server had a problem. Try again in a moment.",
  );
}
