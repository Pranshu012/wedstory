import { expect, test } from "@playwright/test";
import { catalogue } from "../../lib/catalogue";

for (const { slug, renderer } of catalogue) {
  test(
    slug + " · floating icons and full-height progress",
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/preview/" + slug);
      const original = renderer === "original";
      const detail =
        original ||
        [
          "register",
          "river",
          "rooftops",
          "windowSeat",
          "tide",
          "ivory",
          "jasmine",
          "baraat",
          "garba",
          "stationery",
          "bells",
          "lake",
          "ocean",
          "wild",
          "cinema",
          "sun",
          "rain",
        ].includes(renderer);
      const scope = original ? page.frameLocator("iframe") : page;
      const scroll = scope.locator(
        original
          ? "html"
          : renderer === "ocean" ||
              renderer === "wild" ||
              renderer === "cinema" ||
              renderer === "sun" ||
              renderer === "rain" ||
              renderer === "lake"
            ? ".lkScroll"
            : renderer === "stationery" || renderer === "bells"
              ? ".blScroll"
              : renderer === "garba"
                ? ".gaScroll"
                : renderer === "baraat"
                  ? ".baScroll"
                  : renderer === "jasmine"
                    ? ".jsScroll"
                    : renderer === "ivory"
                      ? ".ivScroll"
                      : renderer === "tide"
                        ? ".tideScroll"
                        : renderer === "windowSeat"
                          ? ".wsScroll"
                          : renderer === "register"
                            ? ".rgScroll"
                            : renderer === "river"
                              ? ".rvScroll"
                              : renderer === "rooftops"
                                ? ".rtScroll"
                                : ".reader",
      );
      if (original) {
        const open = scope.getByRole("button", {
          name: /Open Aarav & Mahi wedding invitation/i,
        });
        await open.click();
        await expect(open).toHaveCount(0);
      } else if (!detail) {
        await page.locator(".hoursOpen,button.unseal").first().press("Enter");
        await expect(page.locator(".coverFrame")).toHaveCount(0);
      }
      if (renderer === "ocean") {
        await page.locator(".ocOpen").click();
        await expect(page.locator(".ocGate")).toHaveCount(0);
      }
      if (renderer === "wild") {
        await page.locator(".wiOpen").click();
        await expect(page.locator(".wiGate")).toHaveCount(0);
      }
      if (renderer === "cinema") {
        await page.locator(".cinOpen").click();
        await expect(page.locator(".cinGate")).toHaveCount(0);
      }
      if (renderer === "sun") {
        await page.locator(".sunOpen").click();
        await expect(page.locator(".sunGate")).toHaveCount(0);
      }
      if (renderer === "rain") {
        await page.locator(".rainOpen").click();
        await expect(page.locator(".rainOpen")).toHaveCount(0);
      }
      const trail = scope.locator('[data-trail="' + renderer + '"]');
      await expect(trail).toHaveCount(1);
      await expect(trail).toHaveAttribute("aria-hidden", "true");
      const move = async (ratio: number) => {
        await scroll.evaluate(
          (el, p) =>
            el.scrollTo({
              top: p * (el.scrollHeight - el.clientHeight),
              behavior: "instant",
            }),
          ratio,
        );
        await expect
          .poll(() =>
            trail
              .locator(".trailTip")
              .evaluate((el) =>
                Math.round(parseFloat((el as HTMLElement).style.top)),
              ),
          )
          .toBe(ratio * 100);
        await expect(trail).toBeInViewport();
        await expect(trail).toHaveCSS("pointer-events", "none");
        if (detail) {
          const mark = trail.locator(".edgeMark");
          await expect(mark).toBeVisible();
          const rect = (await mark.boundingBox())!;
          const rail = (await trail.boundingBox())!;
          expect(
            Math.abs(rect.y - rail.y - ratio * (rail.height - rect.height)),
          ).toBeLessThan(2);
          return;
        }
        return trail
          .locator("[data-mark]")
          .evaluateAll(
            (nodes) =>
              nodes.filter((el) => Number(getComputedStyle(el).opacity) > 0.3)
                .length,
          );
      };
      const checkBounds = async () => {
        // Grid-based invitations frame only their scrolling artwork.
        const box = await (
          detail && !original ? scroll : page.locator(".invitation")
        ).boundingBox();
        const rail = await trail.boundingBox();
        expect(rail).toBeTruthy();
        expect(rail!.y).toBeCloseTo(box!.y, 0);
        expect(rail!.height).toBeCloseTo(box!.height, 0);
        if (
          renderer === "ocean" ||
          renderer === "wild" ||
          renderer === "cinema" ||
          renderer === "sun" ||
          renderer === "rain" ||
          renderer === "lake" ||
          renderer === "stationery" ||
          renderer === "bells" ||
          renderer === "garba" ||
          renderer === "baraat" ||
          renderer === "jasmine" ||
          renderer === "tide" ||
          renderer === "ivory"
        ) {
          const beach = (await page
            .locator(
              ".tideBook,.ivBook,.jsBook,.baBook,.gaBook,.blBook,.lkBook",
            )
            .boundingBox())!;
          expect(rail!.x + rail!.width).toBeCloseTo(beach.x + beach.width, 0);
        } else if (renderer === "register") {
          const silk = (await page.locator(".rgRoll").boundingBox())!;
          const seam = Math.min(box!.x + box!.width, silk.x + silk.width + 10);
          expect(rail!.x + rail!.width).toBeCloseTo(seam, 0);
        } else
          expect(rail!.x + rail!.width).toBeCloseTo(box!.x + box!.width, 0);
        if (detail) {
          await expect(trail.locator(".edgeWake")).toHaveCount(1);
          await expect(trail.locator(".trailThread, [data-mark]")).toHaveCount(
            0,
          );
        }
        await expect(scroll).toHaveCSS("scrollbar-width", "none");
      };
      await move(0);
      await checkBounds();
      const share = scope.getByRole("button", {
        name: original
          ? /Share Aarav & Mahi wedding invitation/i
          : "Share schedule",
      });
      const audio = scope.getByRole("button", {
        name: original ? /Two Banks/ : "Play music",
      });
      const checkIcons = async (wide: boolean) => {
        const frame = (await page.locator(".invitation").boundingBox())!;
        for (const icon of [share, audio]) {
          await expect(icon).toHaveText("");
          await expect(icon.locator("svg")).toBeVisible();
          const rect = (await icon.boundingBox())!;
          expect(rect.width).toBeGreaterThanOrEqual(40);
          expect(rect.height).toBeCloseTo(rect.width, 0);
          expect(frame.y + frame.height - rect.y - rect.height).toBeLessThan(
            24,
          );
          if (icon === share && !wide)
            expect(rect.x - frame.x).toBeLessThan(24);
          else
            expect(frame.x + frame.width - rect.x - rect.width).toBeLessThan(
              icon === share ? 80 : 24,
            );
        }
      };
      await checkIcons(false);
      await share.click();
      await expect(scope.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(scope.getByRole("dialog")).toHaveCount(0);
      if (!original) {
        await audio.click();
        await scope.getByRole("button", { name: "Pause music" }).click();
        await expect(audio).toBeVisible();
      }
      const half = await move(0.5);
      const end = await move(1);
      if (!detail) {
        expect(half).toBeGreaterThan(1);
        expect(end).toBeGreaterThan(half!);
      }
      if (process.env.TRAIL_SHOTS) {
        await page.waitForTimeout(850);
        await page.screenshot({
          path: process.env.TRAIL_SHOTS + "/" + renderer + ".jpg",
          quality: 90,
        });
      }
      const reverse = await move(0.2);
      if (!detail) expect(reverse).toBeLessThan(half!);
      for (const width of [360, 430, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await checkBounds();
      }
      await checkIcons(true);
      await move(0.75);
      await checkBounds();
      await move(1);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(trail).toBeHidden();
      await expect(scroll).not.toHaveCSS("scrollbar-width", "none");
    },
  );
}
