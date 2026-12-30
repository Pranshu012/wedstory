import { useState } from "react";
import { publicPath } from "@/lib/assets";
import { displayDate, type WeddingContent } from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { monogram } from "./rain";
export function IllustratedProgramme({
  data,
  sky = false,
  cinema = false,
  wild = false,
  ocean = false,
}: {
  data: WeddingContent;
  sky?: boolean;
  cinema?: boolean;
  wild?: boolean;
  ocean?: boolean;
}) {
  const [error, setError] = useState(false),
    hi = data.language === "Hindi";
  async function save() {
    try {
      const plain = cinema || ocean || wild;
      const art = new Image(),
        gem = new Image();
      art.src = publicPath(
        wild
          ? "/art/wild-night.webp"
          : ocean
            ? "/art/ocean-reef.webp"
            : cinema
              ? "/art/cinema-seats.webp"
              : sky
                ? "/art/sun-night.webp"
                : "/art/rain-evening.webp",
      );
      if (!plain)
        gem.src = publicPath(
          sky ? "/art/sun-dial.webp" : "/art/rain-clasp.webp",
        );
      await Promise.all([
        art.decode(),
        plain ? null : gem.decode(),
        document.fonts.ready,
      ]);
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 2280 + Math.max(0, data.events.length - 3) * 290;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = wild
        ? "#032e21"
        : ocean
          ? "#022644"
          : cinema
            ? "#320d12"
            : sky
              ? "#07163a"
              : "#002416";
      ctx.fillRect(0, 0, 1080, canvas.height);
      ctx.drawImage(art, 0, canvas.height - 2280, 1080, 2280);
      if (sky || plain) {
        ctx.fillStyle = wild
          ? "#012619da"
          : ocean
            ? "#001c38bd"
            : cinema
              ? "#320d12bb"
              : "#07163aa8";
        ctx.fillRect(0, 0, 1080, canvas.height - 740);
      }
      if (!plain) ctx.drawImage(gem, 450, 80, 180, 180);
      ctx.textAlign = "center";
      function line(text: string, y: number, size: number, gold = false) {
        ctx.font =
          "600 " + size + "px " + getComputedStyle(document.body).fontFamily;
        ctx.fillStyle = gold ? "#f4c77a" : "#fff3d6";
        ctx.fillText(text, 540, y, 965);
      }
      if (plain)
        line(hi ? "शुभ विवाह" : "★   THE WEDDING OF   ★", 210, 40, true);
      else if (!sky) line(monogram(data), 185, 36, true);
      line(data.partner1.name + " & " + data.partner2.name, 385, 78);
      line(data.timezone, 465, 34, true);
      data.events.forEach((event, i) => {
        const y = 626 + i * 290;
        line(
          displayDate(event.date, hi) + " · " + guestTime(event.time),
          y,
          40,
          true,
        );
        line(event.title, y + 86, 60);
        if (data.rooftops?.venue !== false) {
          line(event.venue, y + 148, 41);
          line(event.address, y + 198, 32);
        }
      });
      const a = document.createElement("a");
      a.download = "wedding-programme.jpg";
      a.href = canvas.toDataURL("image/jpeg", 0.95);
      a.click();
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <button className="rainSave" type="button" onClick={save}>
      {error
        ? hi
          ? "फिर से सहेजें"
          : "Try saving again"
        : hi
          ? "कार्यक्रम की तस्वीर सहेजें"
          : "Save programme as a picture"}
    </button>
  );
}
