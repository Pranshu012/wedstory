// Only the API route invokes a function. Assets are served directly by Pages.
export function onRequest({ request, env }) {
  const url = new URL(request.url);
  if (
    ![
      "invites.beyondfolio.in",
      "beyondfolio-invites.pages.dev",
      "127.0.0.1",
      "localhost",
    ].includes(url.hostname)
  )
    return new Response("API unavailable on preview branches", { status: 403 });
  if (request.method === "POST" && request.headers.get("origin") !== url.origin)
    return new Response("Wrong origin", { status: 403 });
  return env.STUDIO.get(env.STUDIO.idFromName("studio-v1")).fetch(request);
}
