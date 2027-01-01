import { test } from "node:test";
import assert from "node:assert/strict";
import { briefChat, replyChat } from "../lib/custom-chat";
const data = {
  name: "आर्या",
  phone: "9000000000",
  date: "",
  idea: "Beach & sky #1",
  id: "abcd1234-5678",
};
test("WhatsApp draft preserves the full enquiry and reference", () => {
  const url = new URL(briefChat("919000000000", data));
  assert.equal(url.origin, "https://wa.me");
  const text = url.searchParams.get("text")!;
  for (const value of [
    data.name,
    data.phone,
    data.idea,
    "#abcd1234",
    "To be decided",
  ])
    assert.ok(text.includes(value));
  assert.equal(briefChat(undefined, data), "");
});
test("Reply handles local and international contacts", () => {
  assert.equal(new URL(replyChat(data)).pathname, "/919000000000");
  assert.equal(
    new URL(replyChat({ ...data, phone: "+447700900000" })).pathname,
    "/447700900000",
  );
  assert.equal(replyChat({ ...data, phone: "bad" }), "");
});
