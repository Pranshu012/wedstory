import { test, expect } from "@playwright/test";
import { catalogue, sample } from "../../lib/catalogue";
import { displayDate } from "../../lib/content";

const interactive = catalogue.filter((d) =>
  ["river", "rooftops", "register", "windowSeat", "tide"].includes(d.renderer),
);
test.use({ hasTouch: true, viewport: { width: 360, height: 740 } });

test("Date keepsakes support taps, reduced motion and independent keyboard access", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const design of interactive) {
    await page.goto("/preview/" + design.slug);
    const scene = page.locator(".drScene"),
      buttons = scene.locator("button"),
      hint = scene.locator(".drHint");
    const date = displayDate(sample(design).date);
    await expect(buttons).toHaveCount(design.renderer === "rooftops" ? 3 : 1);
    await expect(page.locator(".weekInner")).toBeHidden();
    for (const button of await buttons.all()) {
      await button.tap();
      await expect(button).toHaveAttribute("aria-pressed", "true");
    }
    await expect(hint).toContainText(date);
    await expect(page.locator(".weekInner")).toBeHidden();
    expect(
      await scene.evaluate((el) => el.getAnimations({ subtree: true }).length),
    ).toBe(0);
    for (const button of await buttons.all()) {
      await button.press("Space");
      await expect(button).toHaveAttribute("aria-pressed", "false");
      await button.press("Enter");
      await expect(button).toHaveAttribute("aria-pressed", "true");
    }
    await expect(hint).toContainText(date);
  }
});

test("Sailing, turning, peeling, holding, unfolding and opening shutters respond to touch without taking over scroll", async ({
  page,
}) => {
  const client = await page.context().newCDPSession(page);
  const touch = async (
    type: "touchStart" | "touchMove" | "touchEnd",
    x = 0,
    y = 0,
  ) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  for (const design of catalogue.filter(
    (d) =>
      interactive.includes(d) ||
      d.renderer === "jasmine" ||
      d.renderer === "bells" ||
      d.renderer === "garba" ||
      d.renderer === "baraat",
  )) {
    await page.goto("/preview/" + design.slug);
    const pull =
      design.renderer === "bells" ||
      design.renderer === "garba" ||
      design.renderer === "jasmine" ||
      design.renderer === "baraat";
    const scene = page.locator(
        design.renderer === "bells"
          ? ".blBell"
          : design.renderer === "garba"
            ? ".gaRing"
            : design.renderer === "baraat"
              ? ".baDoors"
              : pull
                ? ".jsFan"
                : ".drScene",
      ),
      button = scene.locator("button").first();
    await scene.evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "center" }),
    );
    const box = (await button.boundingBox())!;
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await touch("touchStart", x, y);
    await touch("touchMove", x, y - 50);
    await touch("touchMove", x, y - 105);
    await touch("touchEnd");
    await expect
      .poll(async () => (await button.boundingBox())!.y)
      .toBeLessThan(box.y - 10);
    await expect(button).toHaveAttribute("aria-pressed", "false");
    if (design.renderer === "rooftops") continue;
    await scene.evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "center" }),
    );
    // A native fling can still be moving the hit target after touchEnd.
    await expect(button).toBeInViewport({ ratio: 1 });
    await button.click({ trial: true });
    const b = (await button.boundingBox())!,
      mid = b.y + b.height * 0.5;
    if (design.renderer === "tide") {
      await touch("touchStart", x, mid);
      await expect
        .poll(() =>
          button.evaluate((el) => parseFloat(el.style.getPropertyValue("--p"))),
        )
        .toBe(1);
    } else {
      const dir = design.renderer === "windowSeat" ? -1 : 1;
      const turn = design.renderer === "register";
      const from = turn ? x : x - dir * b.width * 0.35;
      await touch("touchStart", from, turn ? mid - 28 : mid);
      await touch("touchMove", from + dir * 25, turn ? mid - 24 : mid);
      await touch("touchMove", turn ? x + 48 : x + dir * b.width * 0.26, mid);
      await expect(button).toHaveAttribute(
        pull ? "data-drag" : "data-tracking",
        "true",
      );
    }
    await touch("touchEnd");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(scene.locator(pull ? "[aria-live]" : ".drHint")).toContainText(
      displayDate(sample(design).date),
    );
  }
});
