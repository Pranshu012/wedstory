import { expect, test } from "@playwright/test";
import { catalogue } from "../../lib/catalogue";

for (const { slug, renderer } of catalogue) {
  test(
    slug + " · right margin draws, reverses and honours reduced motion",
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/preview/" + slug);
      const original = renderer === "original";
      const scope = original ? page.frameLocator("iframe") : page;
      const scroll = scope.locator(
        original
          ? "html"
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
      } else if (!["register", "river", "rooftops"].includes(renderer)) {
        await page.locator(".hoursOpen,button.unseal").first().press("Enter");
        await expect(page.locator(".coverFrame")).toHaveCount(0);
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
        return trail
          .locator("[data-mark]")
          .evaluateAll(
            (nodes) =>
              nodes.filter((el) => Number(getComputedStyle(el).opacity) > 0.3)
                .length,
          );
      };
      const checkBounds = async () => {
        const box = await page.locator(".invitation").boundingBox();
        const rail = await trail.boundingBox();
        expect(rail).toBeTruthy();
        expect(rail!.y).toBeCloseTo(box!.y, 0);
        expect(rail!.height).toBeCloseTo(box!.height, 0);
        expect(rail!.x + rail!.width).toBeCloseTo(box!.x + box!.width, 0);
        await expect(scroll).toHaveCSS("scrollbar-width", "none");
      };
      await move(0);
      await checkBounds();
      const half = await move(0.5);
      expect(half).toBeGreaterThan(1);
      expect(await move(1)).toBeGreaterThan(half);
      if (process.env.TRAIL_SHOTS) {
        await page.waitForTimeout(850);
        await page.screenshot({
          path: process.env.TRAIL_SHOTS + "/" + renderer + ".jpg",
          quality: 90,
        });
      }
      expect(await move(0.2)).toBeLessThan(half);
      for (const width of [360, 430, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await checkBounds();
      }
      await move(0.75);
      await checkBounds();
      await move(1);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(trail).toBeHidden();
      await expect(scroll).not.toHaveCSS("scrollbar-width", "none");
    },
  );
}
