import { Buffer } from "node:buffer";
import {
  randomBytes,
  createHmac,
  createHash,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import type { Store } from "./store";
import { RequestError } from "./error";
import { z } from "zod";

export type Admin = { email: string; password: string };
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const token = () => randomBytes(32).toString("hex");
const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const password = z.string().min(12).max(128);
const login = z
  .object({ action: z.literal("login"), email, password })
  .strict();
const register = login.extend({
  action: z.literal("register"),
  invite: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{64}$/),
  name: z.string().trim().min(2).max(80),
});
export const sessionSeconds = 8 * 3600;
export type Identity = {
  id: string;
  status: string;
  name: string;
  admin: boolean;
};

function derive(password: string, salt: string) {
  if (salt.startsWith("pbkdf2-")) return passwordKey(password, salt);
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key)),
    ),
  );
}
async function passwordKey(password: string, salt: string) {
  // Workers cap a single PBKDF2 invocation at 100,000 iterations. Version
  // the new format: chained calls are NOT interchangeable with legacy hashes.
  const stages = salt.startsWith("pbkdf2-v2-") ? 6 : 1;
  const encoder = new TextEncoder();
  let material: Uint8Array<ArrayBuffer> = encoder.encode(password);
  for (let stage = 0; stage < stages; stage++) {
    const key = await crypto.subtle.importKey(
      "raw",
      material,
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    material = new Uint8Array(
      await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          salt: encoder.encode(stages === 1 ? salt : salt + ":" + stage),
          iterations: stages === 1 ? 600000 : 100000,
          hash: "SHA-256",
        },
        key,
        256,
      ),
    );
  }
  return Buffer.from(material);
}
export function validAdmin(admin: Admin) {
  return (
    email.safeParse(admin.email).success &&
    admin.password.length >= 16 &&
    admin.password.length <= 128
  );
}

export function auth(db: Store, admin?: Admin) {
  // Bind each operator session to its secret cookie and current credentials.
  // A cold start keeps the session. Credential rotation invalidates it.
  const adminId = "admin";
  const binding = (session: string) =>
    "admin:" +
    createHmac("sha256", session)
      .update(
        JSON.stringify([admin?.email.trim().toLowerCase(), admin?.password]),
      )
      .digest("hex");
  if (admin && !validAdmin(admin))
    throw Error(
      "Use a valid admin email and a separate 16–128 character secret.",
    );
  db.exec(
    "CREATE TABLE IF NOT EXISTS partner_invites(email TEXT PRIMARY KEY, digest TEXT NOT NULL, expires INTEGER NOT NULL)",
  );
  function invite(address: string) {
    const recipient = email.parse(address);
    if (
      !admin ||
      recipient === admin.email.trim().toLowerCase() ||
      db.prepare("SELECT 1 FROM partners WHERE email=?").get(recipient)
    )
      throw new RequestError(409, "Use a new partner email address.");
    const code = token();
    db.prepare("DELETE FROM partner_invites WHERE expires<=?").run(Date.now());
    db.prepare(
      "INSERT OR REPLACE INTO partner_invites(email,digest,expires) VALUES(?,?,?)",
    ).run(recipient, digest(code), Date.now() + 72 * 3600000);
    return code;
  }
  const attempts = new Map<string, number[]>();
  let busy = 0;
  function identify(session: string): Identity | undefined {
    if (!admin || !/^[a-f0-9]{64}$/.test(session)) return;
    const row = db
      .prepare("SELECT account FROM sessions WHERE token=? AND expires>?")
      .get(digest(session), Date.now());
    if (!row) return;
    if (admin && row.account === binding(session))
      return {
        id: adminId,
        status: "approved",
        name: "Administrator",
        admin: true,
      };
    const user = db
      .prepare("SELECT id,name,status FROM partners WHERE id=?")
      .get(String(row.account));
    return user && user.status !== "suspended"
      ? {
          id: String(user.id),
          name: String(user.name),
          status: String(user.status),
          admin: false,
        }
      : undefined;
  }
  async function sign(input: unknown, old: string) {
    const parsed = z
      .discriminatedUnion("action", [register, login])
      .safeParse(input);
    if (!parsed.success)
      throw new RequestError(
        400,
        "Check your sign-in details and invitation code.",
      );
    const data = parsed.data;
    const now = Date.now();
    for (const [key, times] of attempts)
      if (times.at(-1)! < now - 600000) attempts.delete(key);
    for (const [key, max] of [
      ["*", 180],
      [data.email, 12],
    ] as const) {
      const recent = (attempts.get(key) ?? []).filter((x) => x > now - 600000);
      if (recent.length >= max || busy >= 2)
        throw new RequestError(429, "Please wait and try again later.");
      attempts.set(key, [...recent, now]);
    }
    busy++;
    try {
      const account = db
        .prepare("SELECT id,hash,status FROM partners WHERE email=?")
        .get(data.email);
      const operator = admin && data.email === admin.email.trim().toLowerCase();
      let id: string;
      if (
        data.action === "login" &&
        operator &&
        admin &&
        timingSafeEqual(
          Buffer.from(digest(admin.password)),
          Buffer.from(digest(data.password)),
        )
      ) {
        id = adminId;
      } else {
        const [salt, hash] = account
          ? String(account.hash).split(":")
          : ["pbkdf2-v2-" + token(), ""];
        // Run the same work for incorrect admin, unknown and partner logins.
        const key = await derive(data.password, salt);
        if (data.action === "register") {
          id = token();
          db.atomic(() => {
            if (
              operator ||
              !db
                .prepare(
                  "DELETE FROM partner_invites WHERE email=? AND digest=? AND expires>?",
                )
                .run(data.email, digest(data.invite), Date.now()).changes
            )
              throw new RequestError(
                403,
                "Invitation invalid or expired. Ask the studio for a new code.",
              );
            if (
              !db
                .prepare(
                  "INSERT OR IGNORE INTO partners(id,email,name,hash) VALUES(?,?,?,?)",
                )
                .run(
                  id,
                  data.email,
                  data.name,
                  salt + ":" + key.toString("hex"),
                ).changes
            )
              throw new RequestError(
                409,
                "Registration unavailable. Try signing in.",
              );
          });
        } else if (
          !operator &&
          account &&
          timingSafeEqual(key, Buffer.from(hash, "hex"))
        )
          id = String(account.id);
        else throw new RequestError(401, "Email or password is incorrect.");
      }
      if (
        account &&
        !operator &&
        db.prepare("SELECT status FROM partners WHERE id=?").get(id)?.status ===
          "suspended"
      )
        throw new RequestError(403, "Partner access is suspended.");
      const session = token();
      db.prepare("DELETE FROM sessions WHERE expires<=? OR token=?").run(
        now,
        digest(old),
      );
      db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
        digest(session),
        operator ? binding(session) : id,
        now + sessionSeconds * 1000,
      );
      return session;
    } finally {
      busy--;
    }
  }
  return {
    invite,
    sign,
    identify,
    logout: (session: string) =>
      db.prepare("DELETE FROM sessions WHERE token=?").run(digest(session)),
  };
}
