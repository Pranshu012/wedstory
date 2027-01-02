import { studioUpi } from "../lib/brand";
import { backups } from "./backups";
import { engine, RequestError } from "../server/engine";
import { sessionSeconds, validAdmin } from "../server/auth";
import { sqlite, type Storage } from "./sql";

interface Env {
  PAYMENT_WHATSAPP?: string;
  CUSTOM_WHATSAPP?: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  LOCAL_TEST?: string;
}
const loopback = (u: URL) =>
  u.hostname === "127.0.0.1" || u.hostname === "localhost";
async function read(request: Request, max: number) {
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400, "Missing request.");
  const decoder = new TextDecoder();
  let n = 0,
    text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if ((n += value.byteLength) > max) {
      await reader.cancel();
      throw new RequestError(
        413,
        "Use smaller photos or a library soundtrack. The combined upload limit is 6 MB.",
      );
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    return JSON.parse(text + decoder.decode()) as unknown;
  } catch {
    throw new RequestError(400, "Invalid JSON.");
  }
}
export class Studio {
  private service: ReturnType<typeof engine>;
  private testing: boolean;
  private whatsapp?: string;
  private storage: Storage;
  private vault: ReturnType<typeof backups>;
  private budgets = new Map<string, { until: number; count: number }>();
  constructor(ctx: { storage: Storage }, env: Env) {
    this.storage = ctx.storage;
    this.whatsapp = env.CUSTOM_WHATSAPP;
    const phone = env.PAYMENT_WHATSAPP ?? "919588823762";
    const db = sqlite(ctx.storage);
    this.vault = backups(db);
    this.testing = env.LOCAL_TEST === "yes";
    const admin =
      env.ADMIN_EMAIL && env.ADMIN_PASSWORD
        ? { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD }
        : undefined;
    this.service = engine(
      db,
      {
        mode: this.testing ? "sandbox" : "offline",
        upi:
          !this.testing && /^[1-9]\d{7,14}$/.test(phone)
            ? { address: studioUpi.address, name: studioUpi.name, phone }
            : undefined,
        async create(reference) {
          if (!env.LOCAL_TEST)
            throw new RequestError(403, "Offline activation only.");
          return { id: reference };
        },
        async check() {
          throw new RequestError(403, "Admin verification required.");
        },
      },
      // A misconfigured admin must pause checkout without taking guest links offline.
      admin && validAdmin(admin) ? admin : undefined,
    );
  }
  async fetch(request: Request) {
    const url = new URL(request.url),
      path = url.pathname.slice(4);
    const headers = new Headers({
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    });
    const json = (body: unknown, status = 200) =>
      Response.json(body, { headers, status });
    try {
      if (this.testing && !loopback(url))
        throw new RequestError(403, "Test mode is local only.");
      const now = Date.now();
      // A wedding venue may have many guests behind one network. Keep guest
      // reads, submissions, private order checks and account actions independent.
      const bucket = path.startsWith("/guest/")
        ? "guest"
        : [
              "/owner",
              "/partner",
              "/reply",
              "/responses",
              "/vault",
              "/market",
            ].includes(path)
          ? path
          : "invalid";
      const key =
        bucket + ":" + (request.headers.get("cf-connecting-ip") || "shared");
      const budget = this.budgets.get(key) ?? { until: now + 60000, count: 0 };
      if (now >= budget.until) {
        budget.count = 0;
        budget.until = now + 60000;
      }
      if (++budget.count > 180)
        throw new RequestError(429, "Please wait a minute before retrying.");
      if (this.budgets.size > 2000)
        for (const [id, b] of this.budgets)
          if (b.until <= now) this.budgets.delete(id);
      this.budgets.set(key, budget);
      if (!loopback(url) && url.protocol !== "https:")
        throw new RequestError(403, "HTTPS required.");
      const id = /^\/guest\/([a-f0-9-]{36})$/.exec(path)?.[1];
      if (id && request.method === "GET") return json(this.service.read(id));
      if (
        request.method !== "POST" ||
        ![
          "/market",
          "/vault",
          "/partner",
          "/owner",
          "/reply",
          "/responses",
        ].includes(path)
      )
        throw new RequestError(404, "Unavailable");
      if (
        request.headers.get("origin") !== url.origin ||
        request.headers.get("content-type") !== "application/json"
      )
        throw new RequestError(403, "Use the original site.");
      const token = /^Bearer ([a-f0-9]{64})$/.exec(
        request.headers.get("authorization") ?? "",
      )?.[1];
      if (
        !token &&
        (path === "/vault" || path === "/owner" || path === "/responses")
      )
        throw new RequestError(401, "Private access required.");
      const input = await read(
        request,
        path === "/market" || path === "/reply" || path === "/responses"
          ? 4096
          : 6 * 1024 * 1024,
      );
      if (path === "/market") {
        const result = this.service.market(input);
        if (
          input &&
          typeof input === "object" &&
          "action" in input &&
          input.action === "enquire" &&
          this.whatsapp
        )
          return json({ ...result, whatsapp: this.whatsapp });
        return json(result);
      }
      // Reserve at least half the free object for orders and guest responses.
      if (path === "/vault") {
        if (
          (this.storage.sql.databaseSize ?? 0) > 480_000_000 &&
          input &&
          typeof input === "object" &&
          "action" in input &&
          (input.action === "save" || input.action === "create")
        )
          throw new RequestError(
            507,
            "Cloud backups are full. Existing backups can still be restored or removed.",
          );
        return json(this.vault(token!, input));
      }
      if (path === "/reply") return json(this.service.replies.submit(input));
      if (path === "/responses") return json(this.service.replies.list(token!));
      if (path === "/owner") return json(await this.service.run(token!, input));
      const secure = url.protocol === "https:";
      const name = (secure ? "__Host-" : "") + "bf_partner";
      const current =
        request.headers
          .get("cookie")
          ?.split(";")
          .map((v) => v.trim())
          .find((v) => v.startsWith(name + "="))
          ?.slice(name.length + 1) ?? "";
      const { session, ...result } = await this.service.partners.request(
        current,
        input,
      );
      if (session !== undefined)
        headers.set(
          "Set-Cookie",
          name +
            "=" +
            session +
            "; HttpOnly; SameSite=Strict; Path=/; Max-Age=" +
            (session ? sessionSeconds : 0) +
            (secure ? "; Secure" : ""),
        );
      return json(result);
    } catch (e) {
      if (e instanceof RequestError)
        return json({ error: e.message }, e.status);
      if (this.testing) console.error(e);
      return json({ error: "Service unavailable. Retry shortly." }, 503);
    }
  }
}
const localGateway = {
  fetch(
    request: Request,
    env: {
      STUDIO: {
        idFromName: (name: string) => unknown;
        get: (id: unknown) => { fetch: (r: Request) => Promise<Response> };
      };
      LOCAL_TEST?: string;
    },
  ) {
    if (env.LOCAL_TEST !== "yes" || !loopback(new URL(request.url)))
      return new Response(null, { status: 404 });
    return env.STUDIO.get(env.STUDIO.idFromName("studio-v1")).fetch(request);
  },
};
export default localGateway;
