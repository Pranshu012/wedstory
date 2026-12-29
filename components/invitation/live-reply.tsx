"use client";
import { createContext, useContext, useRef, useState } from "react";
import { closed, type Answer } from "../../lib/replies";

export type Channel = { guest: string; endpoint: string; zone: string };
export const ReplyChannel = createContext<Channel | null>(null);
function existing(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
// One write-only credential per browser and published invitation. Never cache guest details.
export function useLiveReply(deadline: string, hi = false) {
  const channel = useContext(ReplyChannel);
  const storage = "vowra.reply." + channel?.guest;
  const [editor, setEditor] = useState(() =>
    channel ? existing(storage) : null,
  );
  const key = useRef(editor);
  const [busy, sending] = useState(false),
    [error, warn] = useState("");
  const [note, write] = useState("");
  const locked = useRef(false);
  const ended = !!channel && closed(deadline, channel.zone);
  const label = busy
    ? hi
      ? "भेज रहे हैं…"
      : "Sending…"
    : editor
      ? hi
        ? "जवाब बदलें"
        : "Update RSVP"
      : hi
        ? "जवाब भेजें"
        : "Send RSVP";
  async function submit(answer: Omit<Answer, "note">) {
    if (!channel) return true;
    if (locked.current || ended) return false;
    locked.current = true;
    sending(true);
    warn("");
    try {
      key.current ??= crypto.randomUUID();
      const response = await fetch(channel.endpoint, {
        method: "POST",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...answer,
          party: answer.attending ? answer.party : 0,
          note,
          guest: channel.guest,
          editKey: key.current,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok || result.saved !== true) {
        warn(
          hi
            ? "जवाब नहीं भेजा गया। कृपया विवरण जाँचें या परिवार से संपर्क करें।"
            : result.error || "Could not save the reply. Please try again.",
        );
        return false;
      }
      setEditor(key.current);
      try {
        localStorage.setItem(storage, key.current);
      } catch {
        /* Session-only edits when storage is blocked. */
      }
      return true;
    } catch {
      warn(
        hi
          ? "जवाब की पुष्टि नहीं हुई। फिर से कोशिश करें।"
          : "Could not confirm your reply. Check the connection and retry.",
      );
      return false;
    } finally {
      locked.current = false;
      sending(false);
    }
  }
  const hint = channel && (
    <>
      <small>
        {hi
          ? "आपका जवाब मेज़बान को दिखेगा।"
          : "Your reply will be visible to the hosts."}
      </small>
      {editor && (
        <div>
          <small>
            {hi
              ? "इस डिवाइस का पिछला जवाब बदल जाएगा।"
              : "This will replace the last reply from this device."}
          </small>{" "}
          <button
            type="button"
            style={{ textDecoration: "underline", minHeight: 44 }}
            disabled={busy}
            onClick={() => {
              key.current = null;
              setEditor(null);
              warn("");
            }}
          >
            {hi ? "अलग जवाब दें" : "Start a separate reply"}
          </button>
        </div>
      )}
      {error && <div role="alert">{error}</div>}
    </>
  );
  const message = hi ? "आपका जवाब मिल गया।" : "Your RSVP has been saved.";
  const notice = (
    <p role="status">
      {hi
        ? "जवाब देने की अवधि समाप्त हो गई है। कृपया परिवार से संपर्क करें।"
        : "RSVPs are closed. Please contact the hosts directly."}
    </p>
  );
  return {
    live: !!channel,
    note,
    write,
    submit,
    busy,
    label,
    ended,
    hint,
    message,
    notice,
  };
}
