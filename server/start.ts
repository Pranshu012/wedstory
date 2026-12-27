import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { publisher, RequestError } from "./publisher";
import { razorpay, type Gateway } from "./payment";

const env = process.env;
const origin = new URL(env.VOWRA_SITE_ORIGIN || "http://127.0.0.1:3289");
const local = ["localhost", "127.0.0.1"].includes(origin.hostname);
const sandbox = env.VOWRA_SANDBOX === "1";
if (
  (sandbox && !local) ||
  (!local && origin.protocol !== "https:") ||
  origin.hostname.endsWith(".github.io")
)
  throw Error(
    "Use a dedicated HTTPS origin for hosted invitations. Sandbox runs on loopback only.",
  );
if (!sandbox && !env.VOWRA_DB)
  throw Error("Set VOWRA_DB to a persistent path outside the website.");
process.umask(0o077);
const gateway: Gateway = sandbox
  ? {
      mode: "sandbox",
      async create() {
        return { id: randomUUID() };
      },
      async check() {
        throw Error("No provider in sandbox");
      },
    }
  : razorpay(
      env.RAZORPAY_KEY_ID || "",
      env.RAZORPAY_KEY_SECRET || "",
      origin.origin,
    );
if (gateway.mode === "live" && (local || env.VOWRA_ENABLE_LIVE !== "yes"))
  throw Error("Live mode requires explicit activation on an HTTPS site.");
const service = publisher(env.VOWRA_DB || ":memory:", gateway);
if (!sandbox) {
  const reconcile = async () => {
    try {
      await service.reconcile();
    } finally {
      setTimeout(reconcile, 30 * 60 * 1000).unref();
    }
  };
  void reconcile();
}
const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Access-Control-Allow-Origin", origin.origin);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  try {
    if (req.method === "OPTIONS") {
      res.writeHead(204).end();
      return;
    }
    const id = /^\/guest\/([a-f0-9-]{36})$/.exec(req.url ?? "")?.[1];
    if (req.method === "GET" && id) {
      res.end(JSON.stringify(service.read(id)));
      return;
    }
    if (req.url !== "/owner" || req.method !== "POST")
      throw new RequestError(404, "Unavailable");
    if (
      req.headers.origin !== origin.origin ||
      req.headers["content-type"] !== "application/json"
    )
      throw new RequestError(403, "Open the invitation on the original site.");
    const token = /^Bearer ([a-f0-9]{64})$/.exec(
      req.headers.authorization ?? "",
    )?.[1];
    if (!token) throw new RequestError(401, "Project access required.");
    const chunks: Buffer[] = [];
    let length = 0;
    for await (const chunk of req) {
      length += chunk.length;
      if (length > 31 * 1024 * 1024)
        throw new RequestError(413, "Reduce the photo or music file size.");
      chunks.push(chunk);
    }
    const result = await service.run(
      token,
      JSON.parse(Buffer.concat(chunks).toString()),
    );
    res.end(JSON.stringify(result));
  } catch (error) {
    const failure =
      error instanceof RequestError
        ? error
        : new RequestError(
            503,
            "Could not verify this order. Please retry before making another payment.",
          );
    res.statusCode = failure.status;
    res.end(JSON.stringify({ error: failure.message }));
  }
});
server.requestTimeout = 60000;
server.listen(Number(env.VOWRA_PORT || 3291), "127.0.0.1", () =>
  console.log("Invitation service ready in " + gateway.mode + " mode."),
);
