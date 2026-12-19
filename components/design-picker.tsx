"use client";
import { useState } from "react";
import { catalogue, type Design } from "@/lib/catalogue";
import type { WeddingContent } from "@/lib/content";
import { Modal } from "./dialog";
import { Cover } from "./invitation/covers";

type Props = {
  current: Design;
  data: WeddingContent;
  copy: (design: Design) => Promise<void>;
  close: () => void;
};

export function DesignPicker({ current, data, copy, close }: Props) {
  const [choice, select] = useState<Design>();
  const [busy, wait] = useState(false);
  const [error, report] = useState(false);
  async function switchTo() {
    if (!choice || busy) return;
    wait(true);
    report(false);
    try {
      await copy(choice);
    } catch {
      report(true);
      wait(false);
    }
  }
  return (
    <Modal
      label="Change design"
      style="picker"
      close={() => {
        if (!busy) close();
      }}
    >
      <h2>Change design</h2>
      <p>
        We’ll keep your {current.name} draft and create a copy with your
        wording, events and photos.
      </p>
      <div className="designChoices">
        {catalogue
          .filter((d) => d.id !== current.id && d.type === current.type)
          .map((d) => {
            const compatible = d.languages.includes(data.language);
            return (
              <button
                key={d.id}
                disabled={!compatible || busy}
                aria-pressed={choice?.id === d.id}
                onClick={() => select(d)}
              >
                <span className="miniCover">
                  <Cover design={d} data={data} />
                </span>
                <span>{d.name}</span>
                {!compatible && (
                  <small>
                    Supports {d.languages.join(" and ")} only. Change the
                    language in step 5 first.
                  </small>
                )}
              </button>
            );
          })}
      </div>
      {choice && (
        <p>
          Colour palette · {choice.palettes[data.palette].name}
          {choice.medium === "Illustration" &&
            data.portrait &&
            " · Your portrait stays in the copy. The cover uses an illustration."}
        </p>
      )}
      {error && (
        <p role="alert" className="error">
          The copy couldn’t be saved. Check your available browser storage.
        </p>
      )}
      <div className="actions">
        <button className="btn" disabled={!choice || busy} onClick={switchTo}>
          {busy ? "Saving…" : "Create copy & edit"}
        </button>
        <button className="link" disabled={busy} onClick={close}>
          Cancel
        </button>
      </div>
    </Modal>
  );
}
