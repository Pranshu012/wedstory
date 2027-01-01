type Contact = { id: string; name: string; phone: string };
function chat(number: string, message: string) {
  return /^\d{8,15}$/.test(number) && number[0] !== "0"
    ? "https://wa.me/" + number + "?text=" + encodeURIComponent(message)
    : "";
}
export function briefChat(
  number: string | undefined,
  r: Contact & { date: string; idea: string },
) {
  return chat(
    number ?? "",
    [
      "Hello BeyondFolio, I’d like a quote for a custom wedding invitation.",
      "Request #" + r.id.slice(0, 8),
      "Name: " + r.name,
      "Phone: " + r.phone,
      "Wedding date: " + (r.date || "To be decided"),
      "Design idea: " + r.idea,
    ].join("\n"),
  );
}
export function replyChat(r: Contact) {
  const tel = r.phone.startsWith("+")
    ? r.phone.slice(1)
    : /^0?[6-9]\d{9}$/.test(r.phone)
      ? "91" + r.phone.slice(-10)
      : /^91[6-9]\d{9}$/.test(r.phone)
        ? r.phone
        : "";
  return chat(
    tel,
    "Hello " +
      r.name +
      ", this is BeyondFolio. I’m following up on your custom invitation request #" +
      r.id.slice(0, 8) +
      ". When would be a good time to discuss your idea?",
  );
}
