"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { Phone, Plus } from "lucide-react";
import { contactSchema, maxContacts, type Contact } from "@/lib/contacts";

export function ContactFields({
  value,
  onChange,
  showErrors = false,
}: {
  value: Contact[];
  onChange: (value: Contact[]) => void;
  showErrors?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [touched, mark] = useState<string[]>([]);
  const fields = [
    ["name", "Contact name", "Full name", 48],
    ["relation", "Relationship (optional)", "e.g. Bride’s brother", 40],
    ["phone", "Phone number", "10 digits or + country code", 24],
  ] as const;
  // Focus on commit so a later frame cannot steal input from the phone field.
  const pendingContact = useRef<number | null>(null);
  useLayoutEffect(() => {
    const index = pendingContact.current;
    if (index === null) return;
    pendingContact.current = null;
    root.current
      ?.querySelector<HTMLInputElement>(
        'input[name="contacts.' + index + '.name"]',
      )
      ?.focus();
  }, [value.length]);
  function add() {
    pendingContact.current = value.length;
    onChange([...value, { name: "", relation: "", phone: "" }]);
  }
  return (
    <div className="contactFields" ref={root} id="guest-contacts">
      <div className="contactIntro">
        <div>
          <Phone size={16} aria-hidden />
          Get in touch <small>Optional</small>
        </div>
        <p>
          Who can guests call or WhatsApp? Only add numbers you have permission
          to share.
        </p>
      </div>
      {value.map((person, i) => {
        const check = contactSchema.safeParse(person);
        return (
          <fieldset key={i}>
            <legend>Contact {i + 1}</legend>
            {fields.map(([key, label, hint, max]) => {
              const name = "contacts." + i + "." + key;
              const error =
                (showErrors || touched.includes(name)) &&
                check.error?.issues.find((issue) => issue.path[0] === key)
                  ?.message;
              return (
                <label className="field" key={key}>
                  <span>{label}</span>
                  <input
                    type={key === "phone" ? "tel" : "text"}
                    name={name}
                    value={person[key] || ""}
                    autoComplete="off"
                    placeholder={hint}
                    maxLength={max}
                    required={key !== "relation"}
                    aria-invalid={!!error}
                    aria-describedby={error ? "invalid-" + name : undefined}
                    onBlur={() =>
                      mark((t) => (t.includes(name) ? t : [...t, name]))
                    }
                    onChange={(e) =>
                      onChange(
                        value.map((item, n) =>
                          i === n ? { ...item, [key]: e.target.value } : item,
                        ),
                      )
                    }
                  />
                  {error && (
                    <span className="error" id={"invalid-" + name}>
                      {error}
                    </span>
                  )}
                </label>
              );
            })}
            <button
              className="link"
              type="button"
              aria-label={"Remove contact " + (i + 1)}
              onClick={() => {
                mark([]);
                onChange(value.filter((_, n) => n !== i));
              }}
            >
              Remove contact
            </button>
          </fieldset>
        );
      })}
      {value.length < maxContacts && (
        <button className="link addContact" type="button" onClick={add}>
          <Plus size={16} />
          {value.length ? "Add another contact" : "Add contact"}
        </button>
      )}
    </div>
  );
}
