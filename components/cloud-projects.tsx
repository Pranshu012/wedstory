"use client";
import { useState } from "react";
import { Cloud } from "lucide-react";
import { z } from "zod";
import { api, ownerKey } from "@/lib/owner";
import { drafts, draftSchema, type Draft } from "@/lib/drafts";

type Item = { id: string; updated: number; version: number };
function randomKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
const encoder = new TextEncoder();
async function vault(secret: string) {
  if (!/^[0-9a-f]{64}$/.test(secret))
    throw Error("Enter the 64 characters of your private key.");
  const key = await crypto.subtle.importKey(
    "raw",
    Uint8Array.from(secret.match(/../g)!, (hex) => parseInt(hex, 16)),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
  const hash = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode("beyondfolio-backup-v1:" + secret),
  );
  const token = Array.from(new Uint8Array(hash), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
  async function call(body: object) {
    const res = await fetch(api + "/vault", {
      method: "POST",
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error || "Unable to open your account.");
    return data;
  }
  return {
    call,
    async save(draft: Draft, version: number) {
      const name = ownerKey(draft.id);
      const owner = localStorage.getItem(name) ?? randomKey();
      const bytes = encoder.encode(JSON.stringify({ draft, owner }));
      if (bytes.length > 4600000)
        throw Error(
          "For cloud backup, reduce photos or use library music. Your local project is unchanged.",
        );
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ciphertext = new Uint8Array(
        await crypto.subtle.encrypt(
          { name: "AES-GCM", iv, additionalData: encoder.encode(draft.id) },
          key,
          bytes,
        ),
      );
      const packed = new Uint8Array(ciphertext.length + 12);
      packed.set(iv);
      packed.set(ciphertext, 12);
      const parts: string[] = [];
      for (let i = 0; i < packed.length; i += 16384)
        parts.push(String.fromCharCode(...packed.subarray(i, i + 16384)));
      localStorage.setItem(name, owner);
      return call({
        action: "save",
        id: draft.id,
        version,
        payload: btoa(parts.join("")),
      });
    },
    async load(id: string) {
      const { payload } = await call({ action: "load", id });
      const bytes = Uint8Array.from(atob(payload), (v) => v.charCodeAt(0));
      const plain = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: bytes.slice(0, 12),
          additionalData: encoder.encode(id),
        },
        key,
        bytes.subarray(12),
      );
      const { draft, owner } = z
        .object({
          draft: draftSchema,
          owner: z.string().regex(/^[0-9a-f]{64}$/),
        })
        .parse(JSON.parse(new TextDecoder().decode(plain)));
      const present = localStorage.getItem(ownerKey(id));
      if (draft.id !== id || (present && present !== owner))
        throw Error("This project belongs to a different order.");
      if (
        (await drafts.find(id)) &&
        !confirm("Replace this device’s draft with the saved cloud copy?")
      )
        return;
      await drafts.save(draft);
      localStorage.setItem(ownerKey(id), owner);
      location.reload();
    },
  };
}
export function CloudProjects({ projects }: { projects: Draft[] }) {
  const [input, setInput] = useState(""),
    [session, signIn] = useState<Awaited<ReturnType<typeof vault>>>(),
    [items, show] = useState<Item[]>([]),
    [status, say] = useState(""),
    [busy, wait] = useState(false);
  async function run(work: () => Promise<void>) {
    wait(true);
    say("");
    try {
      await work();
    } catch (e) {
      say(e instanceof Error ? e.message : "Please try again.");
    } finally {
      wait(false);
    }
  }
  async function connect(create: boolean) {
    const secret = create ? randomKey() : input.trim();
    const client = await vault(secret);
    const result = await client.call({ action: create ? "create" : "list" });
    show(result.items);
    signIn(client);
    setInput(create ? secret : "");
  }
  return (
    <details className="bfCloud">
      <summary>
        <Cloud size={18} /> Save or restore on another device
      </summary>
      <fieldset disabled={busy}>
        {!session ? (
          <>
            <p>
              Create a private account or enter your sign-in key. Only projects
              you choose to back up will be uploaded.
            </p>
            <label>
              Private sign-in key
              <input
                type="password"
                autoComplete="off"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </label>
            <div>
              <button
                type="button"
                className="btn small"
                disabled={!input}
                onClick={() => run(() => connect(false))}
              >
                Sign in
              </button>
              <button
                type="button"
                className="link"
                onClick={() => run(() => connect(true))}
              >
                Create private account
              </button>
            </div>
          </>
        ) : (
          <>
            {input && (
              <>
                <p>
                  <strong>Save this key in your password manager now.</strong>{" "}
                  Anyone with it can manage your backups and orders. We cannot
                  recover it. Never send it to guests.
                </p>
                <label>
                  Your new sign-in key
                  <input
                    readOnly
                    value={input}
                    onFocus={(e) => e.target.select()}
                  />
                </label>
                <button
                  type="button"
                  className="link"
                  onClick={() =>
                    run(async () => {
                      await navigator.clipboard.writeText(input);
                      say("Key copied. Save it privately.");
                    })
                  }
                >
                  Copy private key
                </button>
              </>
            )}
            <p>
              Back up again after edits. Restoring saves a local copy on this
              device, even after sign-out.
            </p>
            {projects.map((p) => (
              <div key={p.id}>
                <strong>
                  {p.data.partner1.name} &amp; {p.data.partner2.name}
                </strong>
                <button
                  type="button"
                  className="link"
                  onClick={() =>
                    run(async () => {
                      const old = items.find((i) => i.id === p.id);
                      if (
                        old &&
                        !confirm(
                          "Replace the cloud copy with this device’s draft?",
                        )
                      )
                        return;
                      const latest = await drafts.find(p.id);
                      if (!latest) throw Error("Reopen My Projects.");
                      show(
                        (await session.save(latest, old?.version ?? 0)).items,
                      );
                      say("Encrypted backup saved.");
                    })
                  }
                >
                  Back up
                </button>
              </div>
            ))}
            {items.map((item, i) => (
              <div key={item.id}>
                Backup {i + 1} · {new Date(item.updated).toLocaleString()}
                <button
                  type="button"
                  className="link"
                  onClick={() => run(() => session.load(item.id))}
                >
                  Restore
                </button>
                <button
                  type="button"
                  className="link"
                  onClick={() =>
                    run(async () => {
                      if (
                        confirm(
                          "Delete this backup permanently? Local copies will remain.",
                        )
                      )
                        show(
                          (
                            await session.call({
                              action: "remove",
                              id: item.id,
                              version: item.version,
                            })
                          ).items,
                        );
                    })
                  }
                >
                  Delete backup
                </button>
              </div>
            ))}
            <button
              type="button"
              className="link"
              onClick={() => {
                setInput("");
                signIn(undefined);
                show([]);
                say("");
              }}
            >
              Sign out
            </button>
          </>
        )}
        <p role="status">{status}</p>
      </fieldset>
    </details>
  );
}
