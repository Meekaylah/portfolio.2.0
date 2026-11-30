import { expect, test } from "@playwright/test";

test("the home page loads", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Hi, I'm Michaela");
    await expect(page.getByRole("heading", { name: "Selected work" })).toBeAttached();
});

test("the footer links to the site's source, in a new tab", async ({ page }) => {
    await page.goto("/");
    const source = page.getByRole("contentinfo").getByRole("link", { name: /View source on GitHub/ });
    await expect(source).toHaveAttribute("href", "https://github.com/Meekaylah/portfolio.2.0");
    await expect(source).toHaveAttribute("target", "_blank");
    await expect(source).toHaveAttribute("rel", "noopener noreferrer");
});

test("?recommend opens the note dialog, and Esc closes it", async ({ page }) => {
    await page.goto("/?recommend");
    const dialog = page.getByRole("dialog", { name: "Leave a note" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel("Full name")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
});

test("closing the note dialog returns focus to the link that opened it", async ({ page }) => {
    await page.goto("/");
    const link = page.locator("#words").getByRole("button", { name: "Leave a note here" });
    await link.click();
    const dialog = page.getByRole("dialog", { name: "Leave a note" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(link).toBeFocused();
});

test.describe("on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

    test("the menu opens, and Esc closes it", async ({ page }) => {
        await page.goto("/");
        const button = page.getByRole("button", { name: "Menu" });
        await button.click();
        const menu = page.getByRole("dialog", { name: "Menu" });
        await expect(menu).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(menu).toBeHidden();
        await expect(button).toBeFocused();
    });
});

test("a project preview plays on hover, and not before", async ({ page }) => {
    const videos: string[] = [];
    page.on("request", (request) => {
        if (/\.(webm|mp4)(\?|$)/.test(request.url())) videos.push(request.url());
    });

    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const card = page.locator("#work-track > li").filter({ has: page.locator("button[aria-label*='preview of']") }).first();
    test.skip((await card.count()) === 0, "No project has video yet");

    // Nothing but the stills until someone asks for a preview.
    await expect(card.locator("video")).toHaveCount(0);
    expect(videos).toEqual([]);

    await card.hover();
    const video = card.locator("video");
    await expect(video).toBeAttached();
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
    expect(videos.length).toBeGreaterThan(0);
});
