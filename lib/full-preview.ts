import { sample, type Design } from "./catalogue";
import type { WeddingContent } from "./content";
import { contactDetails, hasContact } from "./contacts";

// Render-only. Never pass this projection to storage, checkout or publication.
export function fullPreview(
  data: WeddingContent,
  design: Design,
): WeddingContent {
  const example = sample(design);
  const hi = data.language === "Hindi";
  const words = (text: string) =>
    text.replace(
      /\b(Mira|Leon|Ira|Neel|Kabir|Devika|Rohan|Elise|Jude)\b/g,
      (name) => {
        const first = example.partner1.name.split(" ")[0];
        const second = example.partner2.name.split(" ")[0];
        return name === first
          ? data.partner1.name
          : name === second
            ? data.partner2.name
            : name;
      },
    );
  const partner = (key: "partner1" | "partner2") => {
    const person = data[key],
      model = example[key];
    return {
      ...person,
      family:
        data.rooftops?.families === false
          ? undefined
          : person.family?.trim() ||
            model.family?.replace(/^(Son|Daughter) of /, ""),
      bio:
        person.bio?.trim() ||
        (hi
          ? key === "partner1"
            ? "मुझे हमारी पहली मुलाकात की हर छोटी बात याद है।"
            : "एक कप चाय से शुरू हुई बात आज यहाँ तक आ पहुँची।"
          : words(model.bio || "")),
    };
  };
  const missingStory = !data.story.trim();
  const missingAlbum = !data.gallery.length;
  let events = data.events;
  const main = events[0];
  if (
    events.length === 1 &&
    main.date === data.date &&
    main.title === "Wedding" &&
    data.rooftops?.timeline !== false
  ) {
    const day = new Date(main.date + "T12:00:00Z");
    day.setUTCDate(day.getUTCDate() - 1);
    const date = day.toISOString().slice(0, 10);
    const titles =
      design.renderer === "lake"
        ? hi
          ? ["स्वागत कहवा", "संगीत"]
          : ["Welcome kahwa", "Sangeet"]
        : design.id === "w25"
          ? hi
            ? ["स्वागत", "रात्रिभोज"]
            : ["Welcome drinks", "Supper"]
          : design.renderer === "bells"
            ? hi
              ? ["स्वागत चाय", "रात्रिभोज"]
              : ["Welcome tea", "Rehearsal supper"]
            : design.renderer === "garba"
              ? hi
                ? ["पिठी", "गरबा"]
                : ["Pithi", "Garba"]
              : design.renderer === "baraat"
                ? hi
                  ? ["मेहंदी", "संगीत"]
                  : ["Mehendi", "Sangeet"]
                : design.renderer === "jasmine"
                  ? hi
                    ? ["स्वागत", "संगीत संध्या"]
                    : ["Family welcome", "Evening music"]
                  : design.renderer === "ivory"
                    ? hi
                      ? ["परिवार का मिलन", "मेहंदी"]
                      : ["Family gathering", "Mehendi"]
                    : hi
                      ? ["हल्दी", "संगीत"]
                      : design.renderer === "tide"
                        ? ["Mehendi & chai", "Dinner by the sea"]
                        : design.renderer === "windowSeat"
                          ? ["Welcome lunch", "Dinner & dancing"]
                          : design.renderer === "register"
                            ? ["Welcome chai", "Sangeet"]
                            : ["Haldi", "Sangeet"];
    if (date < main.date && date.length === 10)
      events = [
        ...titles.map((title, i) => ({
          ...main,
          date,
          time: i ? "19:00" : "11:00",
          title: title + (hi ? " · नमूना" : " · Sample"),
        })),
        main,
      ];
  }
  const result: WeddingContent = {
    ...data,
    partner1: partner("partner1"),
    partner2: partner("partner2"),
    events,
    portrait: data.portrait || example.portrait,
    story: missingStory
      ? hi
        ? "हमारी पहली मुलाकात एक दोस्त की शादी में हुई। सब नाच रहे थे और हम दोनों चाय ढूँढ़ रहे थे। उस रात की बातें आज भी खत्म नहीं हुईं।"
        : words(example.story)
      : data.story,
    gallery: missingAlbum ? example.gallery : data.gallery,
    enabled: {
      ...data.enabled,
      story: missingStory ? example.enabled.story : data.enabled.story,
      gallery: missingAlbum ? example.enabled.gallery : data.enabled.gallery,
    },
    contacts: hasContact(data)
      ? data.contacts
      : contactDetails(example).contacts,
  };
  if (design.renderer === "rooftops" && !hi) {
    const { signal, answer, wish, farewell } = example.rooftops || {};
    result.rooftops = { signal, answer, wish, farewell, ...data.rooftops };
  }
  if (design.renderer === "windowSeat" && !hi) {
    const { heading, dedication, farewell } = example.windowSeat || {};
    result.windowSeat = { heading, dedication, farewell, ...data.windowSeat };
  }
  return result;
}
