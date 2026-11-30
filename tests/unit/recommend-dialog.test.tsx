import { render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RecommendButton, RecommendDialog } from "@/components/sections/RecommendDialog";
import { site } from "@/content/site";

async function setup() {
    const user = userEvent.setup();
    render(
        <>
            <RecommendButton>Leave a note here</RecommendButton>
            <RecommendDialog copy={site.words} email="ada@example.com" linkedin={site.links.recommend} />
        </>,
    );
    await user.click(screen.getByRole("button", { name: "Leave a note here" }));
    return user;
}

async function fillIn(user: UserEvent) {
    await user.type(screen.getByLabelText("Full name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Role and company"), "Engineer, Analytical Engines");
    await user.click(screen.getByLabelText("Colleague"));
    await user.type(screen.getByLabelText("Recommendation"), "A joy to work with.");
    await user.click(screen.getByRole("checkbox", { name: /happy for this to appear/ }));
}

describe("Recommend dialog", () => {
    it("keeps Send disabled until the permission box is ticked", async () => {
        const user = await setup();
        const send = screen.getByRole("button", { name: "Send" });
        const box = screen.getByRole("checkbox", { name: /happy for this to appear/ });

        expect(send).toBeDisabled();
        expect(send).toHaveAccessibleDescription("Tick the box above to send");

        await user.click(box);
        expect(send).toBeEnabled();
        expect(screen.queryByText("Tick the box above to send")).not.toBeInTheDocument();

        await user.click(box);
        expect(send).toBeDisabled();
        expect(send).toHaveAccessibleDescription("Tick the box above to send");
    });

    it("explains what's missing and focuses the first problem", async () => {
        const user = await setup();
        await user.click(screen.getByRole("checkbox", { name: /happy for this to appear/ }));
        await user.click(screen.getByRole("button", { name: "Send" }));

        expect(screen.getByText("Please tell me your name.")).toBeInTheDocument();
        expect(screen.getByText("Please add your role and company.")).toBeInTheDocument();
        expect(screen.getByText("Please pick how we worked together.")).toBeInTheDocument();
        expect(screen.getByText("Please write a sentence or two.")).toBeInTheDocument();
        expect(screen.getByLabelText("Full name")).toHaveFocus();
        expect(screen.getByLabelText("Full name")).toHaveAttribute("aria-invalid", "true");
    });

    it("turns down a profile link that isn't LinkedIn", async () => {
        const user = await setup();
        await fillIn(user);
        await user.type(screen.getByLabelText(/LinkedIn profile URL/), "https://example.com/ada");
        await user.click(screen.getByRole("button", { name: "Send" }));

        expect(screen.getByText("That doesn't look like a LinkedIn profile link.")).toBeInTheDocument();
        expect(screen.getByLabelText(/LinkedIn profile URL/)).toHaveFocus();
    });

    it("says it isn't quite ready when the server answers 501", async () => {
        const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ error: "Not ready yet" }, { status: 501 }));
        const user = await setup();
        await fillIn(user);
        await user.click(screen.getByRole("button", { name: "Send" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(/isn't quite ready yet/);
        expect(screen.getByRole("link", { name: "ada@example.com" })).toBeInTheDocument();
        expect(screen.getByLabelText("Full name")).toHaveValue("Ada Lovelace");
        expect(fetchMock.mock.calls[0][0]).toBe("/api/recommend");
        expect(JSON.parse(fetchMock.mock.calls[0][1]!.body as string)).toMatchObject({
            name: "Ada Lovelace",
            relationship: "Colleague",
            permission: true,
        });
    });

    it("sends a valid note and says thank you", async () => {
        vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ ok: true }));
        const user = await setup();
        await fillIn(user);
        await user.click(screen.getByRole("button", { name: "Send" }));

        expect(await screen.findByText("Sent.")).toBeInTheDocument();
    });

    it("check the 'Sorry, that didn't send' message appears", async () => {
        vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({}, { status: 500 }));
        const user = await setup();
        await fillIn(user);
        await user.click(screen.getByRole("button", { name: "Send" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(/didn't send/);
    });

    it("opens straight away when the address has ?recommend", () => {
        window.history.replaceState(null, "", "/?recommend");
        render(<RecommendDialog copy={site.words} email="ada@example.com" linkedin={site.links.recommend} />);
        expect(screen.getByRole("dialog", { name: "Leave a note" })).toBeInTheDocument();
        window.history.replaceState(null, "", "/");
    });
});
