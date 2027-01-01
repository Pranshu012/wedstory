"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { displayDate, type WeddingContent } from "@/lib/content";
import { publicPath } from "@/lib/assets";
import { Photo } from "./covers";

const vista = "/art/lake-vista.webp";

// Draw a local keepsake without serialising the invitation, photos or draft URL.
async function postcard(first: string, second: string, date: string) {
  const art = new Image();
  art.src = publicPath(vista);
  await Promise.all([art.decode(), document.fonts.ready]);
  const sheet = document.createElement("canvas");
  sheet.width = 1280;
  sheet.height = 960;
  const ctx = sheet.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#fff6df";
  ctx.fillRect(0, 0, 1280, 960);
  ctx.drawImage(art, 40, 40, 1200, 600);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#073b40";
  const names = first + " & " + second;
  const type = '"Bodoni Moda", "Noto Serif Devanagari",serif';
  ctx.font = "500 84px " + type;
  if (ctx.measureText(names).width < 1200) ctx.fillText(names, 640, 764, 1170);
  else {
    ctx.font = "500 55px " + type;
    ctx.fillText(first + " &", 640, 718, 1170);
    ctx.fillText(second, 640, 795, 1170);
  }
  ctx.fillStyle = "#982718";
  ctx.font =
    '700 44px "Manrope Variable","Noto Sans Devanagari Variable",sans-serif';
  ctx.fillText(date, 640, 890, 1160);
  const blob = await new Promise<Blob | null>((resolve) =>
    sheet.toBlob(resolve, "image/png"),
  );
  if (!blob) throw new Error("Image unavailable");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Kashmir-postcard.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

export function LakeCamera({
  data,
  active,
}: {
  data: WeddingContent;
  active: boolean;
}) {
  const [open, setOpen] = useState(false),
    [failed, setFailed] = useState(false);
  const hi = data.language === "Hindi",
    date = displayDate(data.date, hi);
  const day = new Date(data.date + "T00:00:00Z").toLocaleDateString(
    hi ? "hi-IN" : "en-GB",
    { weekday: "long", timeZone: "UTC" },
  );
  const hint = hi ? "तारीख देखने के लिए कैमरा छुएँ" : "Tap the camera for our date";
  return (
    <div className="lkCamera" data-open={open}>
      <button
        type="button"
        aria-pressed={open}
        aria-label={open ? (hi ? "कैमरा रीसेट करें" : "Reset the camera") : hint}
        onClick={() => {
          setOpen(!open);
          setFailed(false);
        }}
      >
        {active && <Photo src="/art/lake-camera.webp" alt="" />}
        <span className="lkIris" aria-hidden />
      </button>
      <div className="lkSlot" aria-hidden={!open}>
        <div>
          {open && (
            <div className="lkPostcard">
              <div className="lkView">
                <Photo
                  src={vista}
                  alt={
                    hi
                      ? "पहाड़ों के बीच शिकारा"
                      : "A shikara full of lotuses below the peaks"
                  }
                />
              </div>
              <b>{day}</b>
              <strong>{date}</strong>
            </div>
          )}
        </div>
      </div>
      <div aria-live="polite">
        {open ? (
          <span className="lkAnnounce">
            {day} · {date}
          </span>
        ) : (
          hint
        )}
      </div>
      {open && (
        <button
          type="button"
          className="lkSave"
          onClick={async () => {
            setFailed(false);
            try {
              await postcard(
                data.partner1.name,
                data.partner2.name,
                day + " · " + date,
              );
            } catch {
              setFailed(true);
            }
          }}
        >
          <Download size={16} aria-hidden />
          {hi ? "पोस्टकार्ड सहेजें" : "Save our postcard"}
        </button>
      )}
      {failed && (
        <p role="status">
          {hi
            ? "तस्वीर सहेजी नहीं जा सकी। नीचे कैलेंडर का विकल्प चुनें।"
            : "Couldn’t save the picture. You can still save the date to your calendar below."}
        </p>
      )}
    </div>
  );
}
