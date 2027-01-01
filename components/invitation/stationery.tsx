"use client";
import "@/app/bells.css";
import "@/app/stationery.css";
import { displayDate } from "@/lib/content";
import { Names, Photo, theme, type InviteProps } from "./covers";
import { useBookReader, type BookOptions } from "./use-book-reader";
import { GuestTools } from "./guest-tools";
import { GuestAlbum, GuestReply } from "./guest-sections";
import { GuestContacts } from "./guest-contacts";
import { CeremonyList } from "./ceremony-list";
import { Countdown } from "./inside";
import { MarginTrail } from "./margin-trail";
import { WeddingWeek } from "./wedding-week";

export function Stationery({
  design,
  data,
  target,
  step,
  startOpen,
}: InviteProps & BookOptions) {
  const {
    stage,
    reader,
    hi,
    settings,
    plan,
    reply,
    help,
    kin,
    story,
    album,
    go,
    schedule,
  } = useBookReader(data, "bl", { target, step, startOpen });
  const ink = design.medium === "Photo";
  const style =
    (
      { w26: "stTemple", w27: "stPressed", w28: "stNews" } as Record<
        string,
        string
      >
    )[design.id] ?? (ink ? "stInk" : "stGold");
  const programmeFirst = ink || style === "stNews";
  const image = ink && data.portrait ? data.portrait : design.assets[0];
  const family = [data.partner1, data.partner2];
  const event = data.events.find((e) => e.date === data.date);
  const illustration = (
    <div className="stArt">
      <Photo src={image} alt="" priority />
    </div>
  );
  const title = (
    <div className="stTitle">
      {style === "stNews" ? (
        <>
          <div className="stMast">
            {hi ? "विवाह समाचार" : "The Wedding Gazette"}
          </div>
          <p>{hi ? "विशेष संस्करण" : "Special edition"}</p>
        </>
      ) : (
        <p>{hi ? "शुभ विवाह" : "The wedding of"}</p>
      )}
      <h1>
        <Names data={data} />
      </h1>
      <time dateTime={data.date}>{displayDate(data.date, hi)}</time>
      {settings?.venue !== false && event?.venue && (
        <p className="stPlace">{event.venue}</p>
      )}
    </div>
  );
  const programme = plan && (
    <section className="blProgram">
      <CeremonyList
        data={data}
        last={target === ".schedule article:last-of-type"}
        variant="bl"
      />
    </section>
  );
  const voices = kin &&
    (!ink ||
      family.some(
        (p) =>
          p.bio?.trim() || (settings?.families !== false && p.family?.trim()),
      )) && (
      <section className="blKin blPage" tabIndex={-1}>
        {!ink && data.portrait && (
          <div className="blPortrait">
            <Photo
              src={data.portrait}
              alt={family.map((p) => p.name).join(" & ")}
            />
          </div>
        )}
        {family.map((p, i) => (
          <div className="stVoice" key={i}>
            <h3>{p.name}</h3>
            {settings?.families !== false && p.family?.trim() && (
              <p>{p.family}</p>
            )}
            {p.bio?.trim() && <blockquote>“{p.bio}”</blockquote>}
          </div>
        ))}
      </section>
    );
  return (
    <div className="invitation blFrame">
      <div
        className={"blStage stPage " + style}
        style={theme({ design, data })}
        ref={stage}
        lang={hi ? "hi" : "en"}
      >
        <GuestTools data={data} settings={settings} />
        <MarginTrail theme="stationery" reader={reader} />
        <div
          className="blScroll"
          ref={reader}
          tabIndex={0}
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
        >
          <div className="blBook">
            <section className="stCover blCover" tabIndex={-1}>
              {ink ? (
                <>
                  {illustration}
                  {title}
                </>
              ) : (
                <>
                  {title}
                  {illustration}
                </>
              )}
              <div className="stLinks">
                {plan && (
                  <button onClick={() => go(".schedule")}>{schedule}</button>
                )}
                {(reply || help) && (
                  <button onClick={() => go(reply ? ".rsvp" : ".blHelp")}>
                    {reply
                      ? help
                        ? hi
                          ? "RSVP और सहायता"
                          : "RSVP & help"
                        : "RSVP"
                      : hi
                        ? "संपर्क"
                        : "Get in touch"}
                  </button>
                )}
              </div>
            </section>
            <section className="blLetter" tabIndex={-1}>
              <div className="blPage">
                {data.blessing?.trim() && (
                  <p className="blPrayer">{data.blessing}</p>
                )}
                <h2>
                  {data.stationery?.welcome?.trim() ||
                    (hi ? "सादर आमंत्रण" : "You’re invited")}
                </h2>
                <p>{data.message}</p>
              </div>
              <WeddingWeek data={data} scene="stationery" />
              {data.enabled.countdown && (
                <Countdown
                  data={data}
                  immediate={step !== undefined || !!target}
                />
              )}
            </section>
            {programmeFirst ? programme : voices}
            {story && (
              <section className="story blPage stStory" tabIndex={-1}>
                <h2>
                  {hi
                    ? "हमारी कहानी"
                    : style === "stNews"
                      ? "How they met"
                      : style === "stPressed"
                        ? "Between the pages"
                        : "Our story"}
                </h2>
                <p>{data.story}</p>
              </section>
            )}
            {programmeFirst ? voices : programme}
            {album && (
              <section className="gallery blAlbum" tabIndex={-1}>
                <GuestAlbum data={data} />
              </section>
            )}
            {reply && (
              <section className="rsvp blReply blPage" tabIndex={-1}>
                <GuestReply data={data} />
              </section>
            )}
            {help && (
              <section className="blHelp blPage" tabIndex={-1}>
                <h2>{hi ? "संपर्क करें" : "Get in touch"}</h2>
                <GuestContacts data={data} />
              </section>
            )}
            <footer className="stEnd">
              <h2>
                {data.stationery?.farewell?.trim() ||
                  (hi ? "आपका इंतज़ार रहेगा" : "With love")}
              </h2>
              <p>
                <Names data={data} />
              </p>
              <button onClick={() => go(".blCover")}>
                ↑ {hi ? "शुरुआत" : "Back to the start"}
              </button>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
