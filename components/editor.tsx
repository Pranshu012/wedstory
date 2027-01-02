"use client";
import { api } from "@/lib/owner";
import { ContactFields } from "./contact-fields";
import { contactDetails } from "@/lib/contacts";
import { Score } from "./invitation/score";
import { greetings } from "@/lib/palace";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  useForm,
  useFieldArray,
  useWatch,
  type FieldPath,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Eye,
  Trash2,
  Plus,
  Upload,
  FolderHeart,
} from "lucide-react";
import Link from "next/link";
import { comparePath } from "@/lib/comparison";
import { useRouter, useSearchParams } from "next/navigation";
import { DesignPicker } from "./design-picker";
import Image from "@/components/site-image";
import { Project } from "./project";
import { Device } from "./invitation/viewer";
import { Modal } from "./dialog";
import { Logo } from "./ornament";
import { type Design } from "@/lib/catalogue";
import {
  displayDate,
  zoneLabel,
  weddingSchema,
  zones,
  type WeddingContent,
} from "@/lib/content";
import { drafts, createDraft, type Draft } from "@/lib/drafts";
type Path = FieldPath<WeddingContent>;
const stepLabels = ["Couple", "Date", "Events", "Photos", "Style", "Review"];
const steps: [string, Path[]][] = [
  ["Couple details", ["partner1", "partner2", "contact", "contacts"]],
  [
    "Date & invitation",
    [
      "date",
      "message",
      "blessing",
      "timezone",
      "jasmine",
      "baraat",
      "garba",
      "stationery",
      "bells",
      "lake",
      "cinema",
      "ocean",
      "wild",
      "sun",
      "rain",
      "ivory",
      "tide",
      "windowSeat",
    ],
  ],
  ["Wedding ceremonies", ["events"]],
  ["Photos & love story", ["story", "gallery", "portrait"]],
  [
    "Make it yours",
    ["rooftops", "language", "enabled", "palette", "rsvp", "story", "gallery"],
  ],
  ["Review & preview", []],
];
const sectionLabels = {
  story: "Love story",
  gallery: "Photo gallery",
  rsvp: api ? "Collect guest RSVPs" : "RSVP demo",
  countdown: "Countdown",
};
const imageTypes = new Set(["image/jpeg", "image/webp", "image/png"]);
const imageName = /\.(jpe?g|png|webp)$/i;
function picture(file: File) {
  return new Promise<string>((resolve, reject) => {
    if (!imageTypes.has(file.type) && !imageName.test(file.name)) {
      reject();
      return;
    }
    const maxBytes = 2 * 1024 * 1024;
    const maxDataUrl = 2900000;
    const reader = new FileReader();
    reader.onerror = () => reject();
    reader.onload = () => {
      const raw = String(reader.result);
      const image = new window.Image();
      image.onerror = () => reject();
      image.onload = () => {
        if (file.size <= maxBytes && raw.length <= maxDataUrl) {
          resolve(raw);
          return;
        }
        const scale = Math.min(
          1,
          1600 / Math.max(image.naturalWidth || 1, image.naturalHeight || 1),
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject();
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        const jpeg = canvas.toDataURL("image/jpeg", 0.86);
        const result =
          jpeg.length <= maxDataUrl
            ? jpeg
            : canvas.toDataURL("image/jpeg", 0.72);
        if (result.length <= maxDataUrl) resolve(result);
        else reject();
      };
      image.src = raw;
    };
    reader.readAsDataURL(file);
  });
}
export function Editor({ design }: { design: Design }) {
  return (
    <Project design={design}>
      {(draft, existing) => (
        <Form
          key={draft.id}
          draft={draft}
          design={design}
          existing={existing}
        />
      )}
    </Project>
  );
}
export function Form({
  business,
  draft,
  design,
  existing,
}: {
  draft: Draft;
  design: Design;
  existing: boolean;
  business?: {
    save: (data: WeddingContent) => Promise<void>;
    close: () => void;
  };
}) {
  const router = useRouter();
  const comparing =
    useSearchParams().get("compare") === "1" && design.status !== "archived";
  const focusContacts = useSearchParams().get("focus") === "contacts";
  useEffect(() => {
    if (!focusContacts) return;
    const button = document.querySelector<HTMLButtonElement>(
      "#guest-contacts .addContact",
    );
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [focusContacts]);
  const [picking, setPicking] = useState(false);
  const [uploadStatus, reportUpload] = useState("");
  const [musicStatus, reportMusic] = useState("");
  const [ordering, announce] = useState("");
  const {
    register,
    control,
    trigger,
    getValues,
    setValue,
    formState,
    getFieldState,
    subscribe,
  } = useForm<WeddingContent>({
    resolver: zodResolver(weddingSchema),
    defaultValues:
      design.status === "archived"
        ? draft.data
        : { ...draft.data, ...contactDetails(draft.data) },
    mode: "onChange",
  });
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "events",
  });
  const data = useWatch({ control }) as WeddingContent;
  const reviewFirst =
    useSearchParams().get("review") === "1" &&
    !business &&
    existing &&
    !focusContacts;
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 800px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const [returning, returnToReview] = useState(false);
  const [step, jump] = useState(reviewFirst ? 5 : 0),
    [mobile, preview] = useState(false),
    [photoError, photoFail] = useState(""),
    [photoTarget, setPhotoTarget] = useState<"portrait" | "gallery">("gallery"),
    [uploading, upload] = useState(false);
  const [status, feedback] = useState(
      business
        ? "Partner draft"
        : existing
          ? "Saved on this device"
          : "Autosave ready",
    ),
    [saved, mark] = useState(existing),
    [invalid, alert] = useState("");
  const revision = useRef(0),
    title = useRef<HTMLHeadingElement>(null);
  useEffect(
    () => () => {
      revision.current++;
    },
    [],
  );
  const persist = useCallback(
    async (manual = false) => {
      const ticket = ++revision.current;
      const parsed = weddingSchema.safeParse(getValues());
      if (!parsed.success) {
        feedback("Incomplete · not saved");
        return false;
      }
      feedback("Saving…");
      try {
        if (business) {
          await business.save(parsed.data);
          return true;
        }
        await drafts.save({ ...draft, data: parsed.data, updated: Date.now() });
        if (ticket === revision.current) {
          if (!new URLSearchParams(location.search).has("draft"))
            history.replaceState(null, "", "?draft=" + draft.id);
          mark(true);
          feedback(manual ? "Draft saved" : "Autosaved");
        }
        return true;
      } catch (err) {
        if (ticket === revision.current)
          feedback(
            business && err instanceof Error
              ? "Save failed · " + err.message
              : "Save failed · check site storage",
          );
        return false;
      }
    },
    [draft, getValues, business],
  );
  useEffect(() => {
    if (business) return;
    return subscribe({
      formState: { values: true },
      callback: () => {
        void persist();
      },
    });
  }, [subscribe, persist, business]);
  const go = (i: number) => {
    if (i === 5) returnToReview(false);
    else if (step === 5) returnToReview(true);
    jump(i);
    alert("");
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      title.current?.focus({ preventScroll: true });
    });
  };
  async function navigate(i: number) {
    if (i <= step) {
      go(i);
      return;
    }
    for (let n = step; n < i; n++) {
      if (!(await trigger(steps[n][1], { shouldFocus: true }))) {
        if (n !== step) go(n);
        alert("Check the highlighted fields before continuing.");
        return;
      }
    }
    go(i);
  }
  async function save() {
    if (await trigger()) {
      alert("");
      await persist(true);
      return;
    }
    const errors = weddingSchema.safeParse(getValues()).error;
    const path = errors?.issues[0].path[0];
    const i = steps.findIndex((s) => s[1].some((f) => f === path));
    if (i >= 0) go(i);
    if (path === "contacts") {
      alert("Check the highlighted guest contact.");
      const name = errors?.issues[0].path.join(".");
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLInputElement>('input[name="' + name + '"]')
          ?.focus(),
      );
    } else alert(errors?.issues[0].message || "Check the highlighted fields.");
  }
  async function switchDesign(next: Design) {
    const content = weddingSchema.parse(getValues());
    const copy = createDraft(next, content);
    await drafts.saveWithCopy(
      { ...draft, data: content, updated: Date.now() },
      copy,
    );
    revision.current++;
    if (!new URLSearchParams(location.search).has("draft")) {
      history.replaceState(null, "", "?draft=" + draft.id);
    }
    router.push("/create/" + next.slug + "?draft=" + copy.id);
  }
  function reorder(from: number, to: number) {
    const name = getValues(`events.${from}.title`) || "Ceremony";
    move(from, to);
    announce(
      name + " moved to position " + (to + 1) + " of " + fields.length + ".",
    );
    requestAnimationFrame(() => {
      const event = document.querySelectorAll(".event")[to];
      event?.scrollIntoView({ block: "nearest" });
    });
  }
  const field = (
    path: Path,
    label: string,
    type = "text",
    max = 100,
    placeholder = "",
  ) => {
    const error = getFieldState(path, formState).error;
    const optional =
      path.startsWith("cinema.") ||
      path.startsWith("ocean.") ||
      path.startsWith("wild.") ||
      path.startsWith("sun.") ||
      path.startsWith("rain.") ||
      path.startsWith("lake.") ||
      path.startsWith("stationery.") ||
      path.startsWith("bells.") ||
      path.startsWith("garba.") ||
      path.startsWith("baraat.") ||
      path.startsWith("jasmine.") ||
      path.startsWith("ivory.") ||
      path.startsWith("tide.") ||
      path.startsWith("windowSeat.") ||
      path.startsWith("rooftops.") ||
      path.endsWith(".map") ||
      path.endsWith(".family") ||
      path.endsWith(".bio") ||
      path === "contact" ||
      path === "blessing" ||
      path === "rsvp.deadline" ||
      (path === "story" && !data.enabled.story);
    const props = {
      ...register(path),
      maxLength: max,
      placeholder,
      required: !optional,
      "aria-invalid": !!error,
      "aria-describedby": error ? "error-" + path : undefined,
    };
    return (
      <label className="field">
        <span className="fieldLabel">{label}</span>
        {type === "textarea" ? (
          <textarea rows={4} {...props} />
        ) : type === "date" || type === "time" ? (
          <span className="pickerInput">
            <input {...props} type={type} />
            {!getValues(path) && (
              <span aria-hidden="true">
                {type === "date" ? "Pick date" : "Pick time"}
              </span>
            )}
          </span>
        ) : (
          <input {...props} type={type} />
        )}
        {error && (
          <span className="error" id={"error-" + path}>
            {error.message}
          </span>
        )}
      </label>
    );
  };
  async function addPhoto(file: File, portrait = false) {
    setPhotoTarget(portrait ? "portrait" : "gallery");
    photoFail("");
    reportUpload("Reading photo…");
    upload(true);
    try {
      const result = await picture(file);
      reportUpload(
        portrait
          ? design.renderer === "cinema" ||
            design.renderer === "ocean" ||
            design.renderer === "wild" ||
            design.renderer === "sun" ||
            design.renderer === "rain" ||
            design.renderer === "lake" ||
            design.renderer === "stationery" ||
            design.renderer === "bells" ||
            design.renderer === "garba" ||
            design.renderer === "baraat" ||
            design.renderer === "jasmine" ||
            design.renderer === "ivory" ||
            design.renderer === "tide" ||
            design.renderer === "windowSeat" ||
            design.renderer === "register" ||
            design.renderer === "rooftops" ||
            design.renderer === "river" ||
            design.renderer === "classic" ||
            design.renderer === "original"
            ? "Couple portrait added."
            : "Cover portrait added."
          : "Photo added to your gallery.",
      );
      if (portrait)
        setValue("portrait", result, {
          shouldValidate: true,
          shouldDirty: true,
        });
      else {
        setValue("gallery", [...getValues("gallery"), result], {
          shouldValidate: true,
          shouldDirty: true,
        });
        setValue("enabled.gallery", true, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    } catch {
      reportUpload("");
      photoFail("Choose a valid JPEG, PNG or WebP image up to 2 MB.");
    } finally {
      upload(false);
    }
  }
  const fileInput = (portrait: boolean) => (
    <label className="fileButton">
      <Upload size={16} />
      {portrait
        ? design.renderer === "cinema" ||
          design.renderer === "ocean" ||
          design.renderer === "wild" ||
          design.renderer === "sun" ||
          design.renderer === "rain" ||
          design.renderer === "lake" ||
          design.renderer === "stationery" ||
          design.renderer === "bells" ||
          design.renderer === "garba" ||
          design.renderer === "baraat" ||
          design.renderer === "jasmine" ||
          design.renderer === "ivory" ||
          design.renderer === "tide" ||
          design.renderer === "windowSeat" ||
          design.renderer === "register" ||
          design.renderer === "rooftops" ||
          design.renderer === "river" ||
          design.renderer === "classic" ||
          design.renderer === "original"
          ? "Upload couple portrait"
          : "Upload cover portrait"
        : "Add gallery photo"}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        disabled={uploading}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void addPhoto(f, portrait);
          e.target.value = "";
        }}
      />
    </label>
  );
  const valid =
    saved &&
    formState.isValid &&
    !status.includes("failed") &&
    status !== "Saving…";
  const device = (
    <Device
      key={step}
      design={design}
      data={data}
      editor
      draft={valid && !business ? draft.id : undefined}
      step={step}
    />
  );
  return (
    <main className="studio">
      <div className="studioBar">
        <Logo />
        {business ? (
          <button
            className="link"
            onClick={() => {
              if (
                !formState.isDirty ||
                window.confirm("Discard unsaved changes?")
              )
                business.close();
            }}
          >
            Back to order
          </button>
        ) : comparing ? (
          <button
            className="link"
            disabled={uploading}
            onClick={async () => {
              if (!(await trigger())) {
                await save();
                return;
              }
              if (await persist(true)) router.replace(comparePath(draft.id));
            }}
          >
            <ArrowLeft size={16} />
            All designs
          </button>
        ) : (
          <Link className="link" href="/dashboard">
            <FolderHeart size={18} />
            My Projects
          </Link>
        )}
        <span
          role="status"
          className={status.includes("failed") ? "error" : ""}
        >
          {business && formState.isDirty && status === "Partner draft"
            ? "Unsaved changes"
            : status}
        </span>
        <button
          className="btn small"
          disabled={!!business && (uploading || status === "Saving…")}
          onClick={save}
        >
          {business ? "Save & return" : "Save draft"}
        </button>
      </div>
      <div className="workspace">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (step < 5) void navigate(returning ? 5 : step + 1);
            else void save();
          }}
        >
          <div className="stepLine">
            <span>
              {step === 5
                ? "Review"
                : returning
                  ? "Editing · " + stepLabels[step]
                  : "Step " + (step + 1) + " of 6"}
            </span>
            {business ? (
              <span>{design.name}</span>
            ) : comparing ? (
              <span>Editing your details</span>
            ) : (
              <button
                type="button"
                className="changeDesign"
                disabled={uploading}
                onClick={async () => {
                  if (!weddingSchema.safeParse(getValues()).success) {
                    await save();
                    return;
                  }
                  setPicking(true);
                }}
              >
                {design.name} <span>Change design</span>
              </button>
            )}
            <button
              className="link mobilePreview"
              type="button"
              onClick={() => preview(true)}
            >
              <Eye size={16} /> Preview
            </button>
          </div>
          <nav aria-label="Personalisation progress" className="progress">
            {steps.map(([name], i) => (
              <button
                key={name}
                aria-label={
                  name.toLowerCase().includes(stepLabels[i].toLowerCase())
                    ? name
                    : stepLabels[i] + " · " + name
                }
                type="button"
                aria-current={step === i ? "step" : undefined}
                title={name}
                onClick={() => navigate(i)}
              >
                <span className={i <= step ? "filled" : ""} />
                <small>{stepLabels[i]}</small>
              </button>
            ))}
          </nav>
          <h1 ref={title} tabIndex={-1}>
            {steps[step][0]}
          </h1>
          <div className="fields">
            {step === 5 && (
              <>
                <p className="note">
                  Choose what guests see. Hiding a section keeps its details in
                  your draft.
                </p>
                <div className="reviewList">
                  {[
                    [
                      data.partner1.name + " & " + data.partner2.name,
                      [
                        data.partner1.family,
                        data.partner2.family,
                        data.contact,
                        ...(data.contacts ?? []).map(
                          (c) => c.name + " · " + c.phone,
                        ),
                      ]
                        .filter(Boolean)
                        .join(" · ") || "Add family or guest contacts",
                    ],
                    [
                      displayDate(data.date) + " · " + zoneLabel(data.timezone),
                      [data.blessing, data.message].filter(Boolean).join(" · "),
                    ],
                    [
                      "Ceremonies · " + data.events.length,
                      data.events
                        .map((e) =>
                          [
                            e.title,
                            displayDate(e.date),
                            e.time,
                            e.venue,
                            e.address,
                          ].join(" · "),
                        )
                        .join("\n"),
                    ],
                    [
                      "Photos & story",
                      [
                        data.portrait ? "Portrait" : "",
                        data.gallery.length + " photos",
                        data.story || "Add your story",
                      ]
                        .filter(Boolean)
                        .join(" · "),
                    ],
                    [
                      "Style & replies",
                      [
                        design.palettes[data.palette]?.name,
                        data.language,
                        data.enabled.rsvp
                          ? "RSVP · up to " +
                            data.rsvp.guestLimit +
                            (data.rsvp.deadline
                              ? " by " + displayDate(data.rsvp.deadline)
                              : "")
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" · "),
                    ],
                  ].map(([name, detail], i) => (
                    <button
                      className="journeyRow"
                      type="button"
                      key={i}
                      onClick={() => go(i)}
                    >
                      <span>
                        <strong>{name}</strong>
                        <small>{detail}</small>
                      </span>
                      <u>Edit</u>
                    </button>
                  ))}
                </div>
                {!business && valid && design.status !== "archived" && (
                  <Link
                    className="link"
                    href={"/preview/" + design.slug + "?draft=" + draft.id}
                  >
                    Open full preview <Eye size={18} />
                  </Link>
                )}
              </>
            )}

            {step === 0 && (
              <>
                <p>
                  {existing
                    ? "Choose a step above to edit it. Open Photos to add pictures or Style to change colours."
                    : design.renderer === "original"
                      ? "Enter the groom’s name first and the bride’s name second."
                      : design.renderer === "classic"
                        ? "Enter the bride’s name first and the groom’s name second to match the portrait and family labels."
                        : "Enter your names as you’d like them to appear on the invitation."}
                </p>
                {field("partner1.name", "First partner’s name", "text", 35)}
                {field("partner2.name", "Second partner’s name", "text", 35)}
                <details>
                  <summary>
                    Family & guest notes <span>Optional</span>
                  </summary>
                  {field("partner1.family", "First family")}
                  {field("partner2.family", "Second family")}
                  {field(
                    "contact",
                    design.status === "archived"
                      ? "Contact for guests"
                      : "Guest assistance note",
                    "textarea",
                    120,
                  )}
                </details>
                {design.status !== "archived" && (
                  <ContactFields
                    value={data.contacts || []}
                    onChange={(items) => {
                      if (invalid) alert("");
                      setValue("contacts", items, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }}
                    showErrors={!!invalid}
                  />
                )}
                <p className="note">
                  {business
                    ? "Save & return updates this private partner draft. Publish separately after review."
                    : "Drafts stay in this browser. Use sample details on shared devices."}
                </p>
              </>
            )}
            {step === 1 && (
              <>
                {field("date", "Wedding date", "date")}
                <label className="field">
                  Time zone
                  <select {...register("timezone")}>
                    {zones.map((z) => (
                      <option key={z} value={z}>
                        {zoneLabel(z)}
                      </option>
                    ))}
                  </select>
                </label>
                {field("message", "Invitation message", "textarea", 600)}
                {design.sections.includes("countdown") && (
                  <label className="checkbox">
                    <input type="checkbox" {...register("enabled.countdown")} />
                    Show wedding countdown
                  </label>
                )}
                {(design.renderer === "ivory" ||
                  design.renderer === "jasmine" ||
                  design.renderer === "baraat" ||
                  design.renderer === "garba" ||
                  design.renderer === "stationery" ||
                  design.renderer === "bells" ||
                  design.renderer === "cinema" ||
                  design.renderer === "ocean" ||
                  design.renderer === "wild" ||
                  design.renderer === "sun" ||
                  design.renderer === "rain" ||
                  design.renderer === "lake") && (
                  <>
                    {field(
                      `${design.renderer}.welcome` as const,
                      "Heading above your invitation",
                      "text",
                      100,
                    )}
                    {field(
                      `${design.renderer}.farewell` as const,
                      "Closing words",
                      "textarea",
                      120,
                    )}
                  </>
                )}
                {design.renderer === "tide" && (
                  <>
                    {field(
                      "tide.destination",
                      "Location on the cover",
                      "text",
                      60,
                    )}
                    {field(
                      "tide.heading",
                      "Welcome by the water",
                      "textarea",
                      120,
                    )}
                    {field(
                      "tide.travel",
                      "Travel note for guests",
                      "textarea",
                      240,
                    )}
                    {field("tide.farewell", "Closing words", "textarea", 70)}
                  </>
                )}
                {design.renderer === "windowSeat" && (
                  <>
                    {field(
                      "windowSeat.destination",
                      "Destination on the cover",
                      "text",
                      60,
                    )}
                    {field(
                      "windowSeat.heading",
                      "Carriage welcome",
                      "textarea",
                      120,
                      "We saved you the window seat.",
                    )}
                    {field(
                      "windowSeat.farewell",
                      "Closing title",
                      "textarea",
                      70,
                    )}
                    {field(
                      "windowSeat.dedication",
                      "Note at the table",
                      "textarea",
                      180,
                    )}
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        checked={data.windowSeat?.mandap !== false}
                        onChange={(e) =>
                          setValue("windowSeat.mandap", e.target.checked, {
                            shouldDirty: true,
                          })
                        }
                      />
                      Show the illustrated couple and mandap at the ceremony
                    </label>
                  </>
                )}
                {design.renderer === "rooftops" && (
                  <>
                    {field("rooftops.city", "Wedding city", "text", 40)}
                    {field(
                      "rooftops.signal",
                      "Opening memory",
                      "textarea",
                      120,
                    )}
                    {field(
                      "rooftops.answer",
                      "When the rooftops light up",
                      "textarea",
                      120,
                    )}
                    {field("rooftops.farewell", "Closing title", "text", 70)}
                    {field("rooftops.wish", "Wedding wish", "textarea", 160)}
                  </>
                )}
                {(design.renderer === "palace" ||
                  design.renderer === "classic" ||
                  design.renderer === "original" ||
                  design.renderer === "cinema" ||
                  design.renderer === "ocean" ||
                  design.renderer === "wild" ||
                  design.renderer === "sun" ||
                  design.renderer === "rain" ||
                  design.renderer === "lake" ||
                  design.renderer === "stationery" ||
                  design.renderer === "bells" ||
                  design.renderer === "garba" ||
                  design.renderer === "baraat" ||
                  design.renderer === "jasmine" ||
                  design.renderer === "ivory" ||
                  design.renderer === "tide" ||
                  design.renderer === "windowSeat" ||
                  design.renderer === "register" ||
                  design.renderer === "rooftops" ||
                  design.renderer === "river") && (
                  <fieldset className="pgPresets">
                    <legend>Choose a welcome</legend>
                    <p className="note">
                      Edit the welcome wording below and set your own ceremonies
                      in the next step.
                    </p>
                    {Object.entries(greetings).map(([key, text]) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={data.blessing === text}
                        onClick={() =>
                          setValue("blessing", text, { shouldDirty: true })
                        }
                      >
                        {key}
                      </button>
                    ))}
                    <button
                      type="button"
                      aria-pressed={!data.blessing}
                      onClick={() =>
                        setValue("blessing", "", { shouldDirty: true })
                      }
                    >
                      No blessing
                    </button>
                  </fieldset>
                )}
                {field(
                  "blessing",
                  "Blessing or welcome · optional",
                  "text",
                  180,
                )}
                <p className="note">
                  Set each ceremony’s date separately in the next step.
                </p>
              </>
            )}
            {step === 2 && (
              <>
                {fields.length > 1 && (
                  <p>Use the arrows to change the order of ceremonies.</p>
                )}
                <span className="sr-only" aria-live="polite">
                  {ordering}
                </span>
                {fields.map((f, i) => (
                  <fieldset className="event" key={f.id}>
                    <legend>
                      Ceremony {i + 1} <span>{data.events[i]?.title}</span>
                    </legend>
                    {fields.length > 1 && (
                      <div className="row">
                        <button
                          type="button"
                          className="icon"
                          aria-label="Move up"
                          disabled={!i}
                          onClick={() => reorder(i, i - 1)}
                        >
                          <ArrowUp size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon"
                          aria-label="Move down"
                          disabled={i === fields.length - 1}
                          onClick={() => reorder(i, i + 1)}
                        >
                          <ArrowDown size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon"
                          aria-label="Remove ceremony"
                          onClick={() => remove(i)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                    {field(`events.${i}.title`, "Ceremony name", "text", 60)}
                    <div className="pair">
                      {field(`events.${i}.date`, "Date", "date")}
                      {field(`events.${i}.time`, "Time", "time")}
                    </div>
                    {field(`events.${i}.venue`, "Venue")}
                    {field(`events.${i}.address`, "Address", "text", 240)}
                    {field(
                      `events.${i}.map`,
                      "Map link · optional",
                      "url",
                      2000,
                      "https://…",
                    )}
                  </fieldset>
                ))}
                {fields.length < 15 && (
                  <button
                    type="button"
                    className="link"
                    onClick={() =>
                      append({
                        title: "",
                        date: data.date,
                        time: "18:00",
                        venue: "",
                        address: "",
                        map: "",
                      })
                    }
                  >
                    <Plus size={16} />
                    Add ceremony
                  </button>
                )}
              </>
            )}
            {step === 3 && (
              <>
                {(design.renderer === "classic" ||
                  design.renderer === "original" ||
                  design.renderer === "cinema" ||
                  design.renderer === "ocean" ||
                  design.renderer === "wild" ||
                  design.renderer === "sun" ||
                  design.renderer === "rain" ||
                  design.renderer === "lake" ||
                  design.renderer === "stationery" ||
                  design.renderer === "bells" ||
                  design.renderer === "garba" ||
                  design.renderer === "baraat" ||
                  design.renderer === "jasmine" ||
                  design.renderer === "ivory" ||
                  design.renderer === "tide" ||
                  design.renderer === "windowSeat" ||
                  design.renderer === "register" ||
                  design.renderer === "rooftops" ||
                  design.renderer === "river") && (
                  <>
                    {field(
                      "partner1.bio",
                      "First partner’s introduction",
                      "textarea",
                      240,
                    )}
                    {field(
                      "partner2.bio",
                      "Second partner’s introduction",
                      "textarea",
                      240,
                    )}
                    {design.renderer === "rooftops" ||
                    design.renderer === "cinema" ||
                    design.renderer === "ocean" ||
                    design.renderer === "wild" ||
                    design.renderer === "sun" ||
                    design.renderer === "rain" ||
                    design.renderer === "lake" ||
                    design.renderer === "stationery" ||
                    design.renderer === "bells" ||
                    design.renderer === "garba" ||
                    design.renderer === "baraat" ||
                    design.renderer === "jasmine" ||
                    design.renderer === "ivory" ||
                    design.renderer === "tide" ||
                    design.renderer === "windowSeat" ||
                    design.renderer === "register" ? (
                      <p className="note">
                        Your portrait appears beside your introductions. Remove
                        it to show initials.
                      </p>
                    ) : design.renderer === "river" ? (
                      <p className="note">
                        Choose a landscape portrait for the riverside arch.
                        Remove the photo to use your initials.
                      </p>
                    ) : (
                      <p className="note">
                        For the two portrait arches, choose a landscape photo
                        with{" "}
                        {design.renderer === "original"
                          ? "the groom on the left and the bride on the right."
                          : "the first partner on the right and the second on the left."}{" "}
                        Remove the photo to use initials.
                      </p>
                    )}
                    {fileInput(true)}
                    {photoTarget === "portrait" && photoError && (
                      <span role="alert" className="error">
                        {photoError}
                      </span>
                    )}
                    {photoTarget === "portrait" &&
                      !photoError &&
                      uploadStatus && (
                        <p className="note" aria-live="polite">
                          {uploadStatus}
                        </p>
                      )}
                    {data.portrait && (
                      <button
                        className="link"
                        type="button"
                        onClick={() => {
                          setPhotoTarget("portrait");
                          photoFail("");
                          setValue("portrait", undefined, {
                            shouldDirty: true,
                          });
                          reportUpload("Using initials.");
                        }}
                      >
                        Use initials instead
                      </button>
                    )}
                  </>
                )}

                <label className="checkbox">
                  <input type="checkbox" {...register("enabled.story")} />
                  Include our story
                </label>
                {(data.enabled.story || data.story) &&
                  field("story", "Your love story", "textarea", 1600)}
                {data.gallery.length > 0 && (
                  <label className="checkbox">
                    <input type="checkbox" {...register("enabled.gallery")} />
                    Include photo gallery
                  </label>
                )}
                <p className="note">
                  JPEG, WebP or PNG up to 2 MB each.{" "}
                  {business
                    ? "Only upload photos with permission."
                    : "Photos stay in this browser."}
                </p>
                {design.medium === "Photo" && (
                  <>
                    {fileInput(true)}
                    {data.portrait && (
                      <button
                        type="button"
                        className="link"
                        onClick={() => {
                          setValue("portrait", undefined);
                          reportUpload("Sample portrait restored.");
                        }}
                      >
                        Restore sample portrait
                      </button>
                    )}
                  </>
                )}
                {photoTarget === "gallery" && (
                  <p className="note" aria-live="polite">
                    {uploadStatus}
                  </p>
                )}
                {!data.gallery.length && (
                  <p>The gallery is hidden until you add a photo.</p>
                )}
                <div className="thumbs">
                  {data.gallery.map((src, i) => (
                    <div key={i}>
                      <Image
                        fill
                        unoptimized={src.startsWith("data:")}
                        src={src}
                        alt={"Gallery photo " + (i + 1)}
                        sizes="100px"
                      />
                      <button
                        type="button"
                        className="icon"
                        aria-label={"Remove photo " + (i + 1)}
                        onClick={() => {
                          reportUpload("Photo removed.");
                          if (data.gallery.length === 1)
                            setValue("enabled.gallery", false);
                          setValue(
                            "gallery",
                            data.gallery.filter((_, j) => i !== j),
                            { shouldValidate: true },
                          );
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                {data.gallery.length < 6 ? (
                  fileInput(false)
                ) : (
                  <p className="note">
                    All six photos are in place. Remove one to add another.
                  </p>
                )}
                {photoTarget === "gallery" && photoError && (
                  <span role="alert" className="error">
                    {photoError}
                  </span>
                )}
              </>
            )}
            {(step === 4 || step === 5) && (
              <>
                {step === 4 && design.renderer !== "original" && (
                  <>
                    <label className="field">
                      Colour palette
                      <select {...register("palette", { valueAsNumber: true })}>
                        {design.palettes.map((p, i) => (
                          <option key={p.name} value={i}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      Invitation language
                      <select {...register("language")}>
                        {design.languages.map((l) => (
                          <option key={l}>{l}</option>
                        ))}
                      </select>
                    </label>
                    <p className="note">
                      Section labels and dates change language. Write the
                      invitation and ceremony names in your chosen language.
                    </p>
                  </>
                )}
                {(design.renderer === "rooftops" ||
                  design.renderer === "cinema" ||
                  design.renderer === "ocean" ||
                  design.renderer === "wild" ||
                  design.renderer === "sun" ||
                  design.renderer === "rain" ||
                  design.renderer === "lake" ||
                  design.renderer === "stationery" ||
                  design.renderer === "bells" ||
                  design.renderer === "garba" ||
                  design.renderer === "baraat" ||
                  design.renderer === "jasmine" ||
                  design.renderer === "ivory" ||
                  design.renderer === "tide" ||
                  design.renderer === "windowSeat" ||
                  design.renderer === "register") && (
                  <>
                    <fieldset className="optional">
                      <legend>
                        {design.renderer === "cinema" ||
                        design.renderer === "ocean" ||
                        design.renderer === "wild" ||
                        design.renderer === "sun" ||
                        design.renderer === "rain" ||
                        design.renderer === "lake" ||
                        design.renderer === "stationery" ||
                        design.renderer === "bells" ||
                        design.renderer === "garba" ||
                        design.renderer === "baraat" ||
                        design.renderer === "jasmine" ||
                        design.renderer === "ivory" ||
                        design.renderer === "tide" ||
                        design.renderer === "windowSeat" ||
                        design.renderer === "register"
                          ? "Invitation chapters"
                          : "Rooftop chapters"}
                      </legend>
                      {(
                        [
                          ["families", "Family introductions"],
                          ["timeline", "Ceremony timeline"],
                          ["venue", "Addresses and directions"],
                          ["itinerary", "Download and share itinerary"],
                        ] as const
                      ).map(([key, label]) => (
                        <label key={key} className="checkbox">
                          <input
                            type="checkbox"
                            checked={data.rooftops?.[key] !== false}
                            disabled={
                              key === "itinerary" &&
                              data.rooftops?.timeline === false
                            }
                            onChange={(e) =>
                              setValue(
                                ("rooftops." + key) as Path,
                                e.target.checked,
                                { shouldDirty: true },
                              )
                            }
                          />
                          {label}
                        </label>
                      ))}
                    </fieldset>
                  </>
                )}
                <fieldset className="optional">
                  <legend>Optional sections</legend>
                  {design.sections.map((s) => (
                    <div className="choiceLine" key={s}>
                      <label className="checkbox">
                        <input
                          type="checkbox"
                          {...register(`enabled.${s}`)}
                          disabled={
                            (s === "gallery" && !data.gallery.length) ||
                            (s === "story" && !data.story.trim())
                          }
                        />
                        {sectionLabels[s]}
                      </label>
                      {((s === "gallery" && !data.gallery.length) ||
                        (s === "story" && !data.story.trim())) && (
                        <button
                          type="button"
                          className="link"
                          onClick={() => {
                            if (s === "story")
                              setValue("enabled.story", true, {
                                shouldDirty: true,
                              });
                            go(3);
                            requestAnimationFrame(() =>
                              document
                                .querySelector<HTMLElement>(
                                  s === "story"
                                    ? 'textarea[name="story"]'
                                    : ".fields .fileButton:last-of-type input",
                                )
                                ?.focus(),
                            );
                          }}
                        >
                          {s === "story" ? "Add story" : "Add photos"}
                        </button>
                      )}
                    </div>
                  ))}
                </fieldset>
                {design.sections.includes("rsvp") && data.enabled.rsvp && (
                  <>
                    {field("rsvp.deadline", "Reply by · optional", "date")}
                    <label className="field">
                      Maximum party size
                      <select
                        {...register("rsvp.guestLimit", {
                          valueAsNumber: true,
                        })}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
                <fieldset className="event musicBlock">
                  <legend>Music</legend>
                  <label className="field">
                    Soundtrack
                    <select
                      name="rooftops.track"
                      value={data.rooftops?.track ?? "library"}
                      onChange={(e) => {
                        setValue(
                          "rooftops.track",
                          e.target.value as "library" | "none" | "upload",
                          { shouldDirty: true, shouldValidate: true },
                        );
                        setValue("rooftops.start", 0, { shouldDirty: true });
                        setValue("rooftops.end", 0, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }}
                    >
                      <option value="library">
                        Two Banks · BeyondFolio instrumental
                      </option>
                      <option value="none">No music</option>
                      {data.rooftops?.mp3 && (
                        <option value="upload">My MP3</option>
                      )}
                    </select>
                  </label>
                  <label className="fileButton">
                    <Upload size={16} />
                    {data.rooftops?.mp3 ? "Replace MP3" : "Upload MP3"}
                    <input
                      type="file"
                      accept="audio/mpeg,audio/mp3,.mp3"
                      disabled={uploading}
                      onChange={async (e) => {
                        const file = e.currentTarget.files?.[0];
                        e.currentTarget.value = "";
                        if (!file) return;
                        upload(true);
                        reportMusic("Checking music…");
                        const url = URL.createObjectURL(file);
                        try {
                          if (
                            file.size > 6 * 1024 * 1024 ||
                            !(
                              file.type === "audio/mpeg" ||
                              file.type === "audio/mp3" ||
                              /\.mp3$/i.test(file.name)
                            )
                          )
                            throw Error();
                          const test = new Audio();
                          await new Promise<void>((ok, bad) => {
                            test.onloadedmetadata = () => ok();
                            test.onerror = bad;
                            test.preload = "metadata";
                            test.src = url;
                          });
                          const encoded = await new Promise<string>(
                            (ok, bad) => {
                              const reader = new FileReader();
                              reader.onload = () => {
                                const raw = String(reader.result);
                                const b64 = raw.split(",")[1];
                                if (!b64) bad();
                                else ok("data:audio/mpeg;base64," + b64);
                              };
                              reader.onerror = bad;
                              reader.readAsDataURL(file);
                            },
                          );
                          setValue("rooftops.duration", test.duration, {
                            shouldDirty: true,
                          });
                          setValue("rooftops.mp3", encoded, {
                            shouldDirty: true,
                          });
                          setValue("rooftops.track", "upload", {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                          setValue("rooftops.start", 0, { shouldDirty: true });
                          setValue("rooftops.end", 0, { shouldDirty: true });
                          reportMusic("Your MP3 is added to this invitation.");
                        } catch {
                          reportMusic("Choose a playable MP3 up to 6 MB.");
                        } finally {
                          URL.revokeObjectURL(url);
                          upload(false);
                        }
                      }}
                    />
                  </label>
                  <p className="note">
                    MP3 up to 6 MB · Use music you have rights to share.
                  </p>
                  {musicStatus && (
                    <p className="note" role="status">
                      {musicStatus}
                    </p>
                  )}
                  <div className="musicActions">
                    {data.rooftops?.track !== "none" && (
                      <div className="musicPreview">
                        <Score settings={data.rooftops} />
                      </div>
                    )}
                    {data.rooftops?.mp3 && (
                      <button
                        type="button"
                        className="link"
                        onClick={() => {
                          setValue("rooftops.track", "none", {
                            shouldDirty: true,
                          });
                          setValue("rooftops.mp3", undefined, {
                            shouldDirty: true,
                          });
                          setValue("rooftops.duration", undefined, {
                            shouldDirty: true,
                          });
                          setValue("rooftops.start", 0, { shouldDirty: true });
                          setValue("rooftops.end", 0, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                          reportMusic("Audio removed.");
                        }}
                      >
                        Remove MP3
                      </button>
                    )}
                  </div>
                </fieldset>
              </>
            )}
          </div>
          {invalid && (
            <p className="error" role="alert">
              {invalid}
            </p>
          )}
          <div className="editBottom">
            <button
              type="button"
              hidden={step === 0}
              className="link"
              onClick={() => go(step - 1)}
            >
              <ArrowLeft size={17} /> Previous
            </button>
            {step < 5 ? (
              <button type="submit" disabled={uploading} className="btn small">
                {returning ? "Back to review" : "Next"} <ArrowRight size={16} />
              </button>
            ) : business ? (
              <button
                className="btn small"
                type="submit"
                disabled={uploading || status === "Saving…"}
              >
                Save & return
              </button>
            ) : valid && design.status !== "archived" ? (
              <Link
                className="btn small"
                href={comparePath(draft.id) + "&review=1"}
              >
                Compare designs <ArrowRight size={16} />
              </Link>
            ) : valid ? (
              <Link
                className="btn small"
                href={"/preview/" + design.slug + "?draft=" + draft.id}
              >
                Open full preview <Eye size={18} />
              </Link>
            ) : (
              <button
                type="submit"
                disabled={uploading || status === "Saving…"}
                className="btn small"
              >
                {status === "Saving…" ? "Saving…" : "Save changes"}
              </button>
            )}
          </div>
        </form>
        <aside aria-label="Live preview" className="reviewLive">
          <div className="liveDevice" inert={compact}>
            {device}
          </div>
          <button
            type="button"
            className="journeyCaption"
            onClick={() => preview(true)}
          >
            <small>Live preview · {stepLabels[step]}</small>
            <strong>
              {
                [
                  data.partner1.name + " & " + data.partner2.name,
                  data.message,
                  data.events.map((e) => e.title + " · " + e.venue).join(" / "),
                  (data.enabled.story && data.story) ||
                    data.gallery.length + " photos",
                  data.language + " · " + (data.rooftops?.track ?? "library"),
                  design.name,
                ][step]
              }
            </strong>
            <u>Expand preview</u>
          </button>
        </aside>
      </div>
      {picking && (
        <DesignPicker
          current={design}
          data={data}
          close={() => setPicking(false)}
          copy={switchDesign}
        />
      )}
      {mobile && (
        <Modal
          label="Live preview"
          style="demoModal mobileStudio"
          close={() => preview(false)}
        >
          {device}
        </Modal>
      )}
    </main>
  );
}
