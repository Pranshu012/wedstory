import { useState } from "react";
import { Phone, MessageCircle } from "lucide-react";
import {
  contactDetails,
  dialNumber,
  showPhone,
  demoPhone,
} from "@/lib/contacts";
import type { WeddingContent } from "@/lib/content";

export function GuestContacts({ data }: { data: WeddingContent }) {
  const { contacts, contact } = contactDetails(data);
  const [notice, notify] = useState<number>();
  const hi = data.language === "Hindi";
  return (
    <div className="guestContacts">
      {contact && <p>{contact}</p>}
      {contacts.length > 0 && (
        <ul>
          {contacts.map(({ name, relation, phone }, i) => {
            const number = dialNumber(phone);
            const call = hi ? "कॉल करें" : "Call";
            function demo(e: React.MouseEvent<HTMLAnchorElement>) {
              if (!number) {
                e.preventDefault();
                notify(i);
              }
            }
            return (
              <li key={i}>
                {relation && <small>{relation}</small>}
                <strong>{name}</strong>
                <span dir="ltr">{showPhone(phone)}</span>
                {(number || phone === demoPhone) && (
                  <div>
                    <a
                      href={number ? "tel:" + number : "#demo"}
                      onClick={demo}
                      aria-label={call + " " + name}
                    >
                      <Phone size={16} aria-hidden />
                      {call}
                    </a>
                    <a
                      href={
                        number ? "https://wa.me/" + number.slice(1) : "#demo"
                      }
                      onClick={demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={"WhatsApp · " + name}
                    >
                      <MessageCircle size={17} aria-hidden />
                      WhatsApp
                    </a>
                  </div>
                )}
                {phone === demoPhone && notice === i && (
                  <small className="demoContact" role="status">
                    {hi
                      ? "डेमो नंबर · किसी को संपर्क नहीं किया गया"
                      : "Demo only · No one will be contacted."}
                  </small>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
