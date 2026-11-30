import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/recommend/route";
import { validateRecommendation } from "@/lib/recommend";

const complete = {
    name: "Ada Lovelace",
    role: "Engineer, Analytical Engines",
    relationship: "Colleague",
    recommendation: "Michaela was a joy to work with.",
    permission: true,
};

function post(body: unknown) {
    return POST(new Request("http://localhost/api/recommend", { method: "POST", body: JSON.stringify(body) }));
}

describe("validateRecommendation", () => {
    it("accepts a complete note", () => {
        const result = validateRecommendation(complete);
        expect(result.ok).toBe(true);
    });

    it("explains every missing field", () => {
        const result = validateRecommendation({});
        expect(result).toEqual({
            ok: false,
            errors: {
                name: "Please tell me your name.",
                role: "Please add your role and company.",
                relationship: "Please pick how we worked together.",
                recommendation: "Please write a sentence or two.",
                permission: "I need your OK before I can share this.",
            },
        });
    });

    it("keeps the recommendation to 800 characters", () => {
        expect(validateRecommendation({ ...complete, recommendation: "a".repeat(800) }).ok).toBe(true);
        expect(validateRecommendation({ ...complete, recommendation: "a".repeat(801) }).ok).toBe(false);
    });

    it("rejects a way of working together it doesn't recognise", () => {
        const result = validateRecommendation({ ...complete, relationship: "Rival" });
        expect(result.ok).toBe(false);
    });

    it("only takes a LinkedIn address as the profile link", () => {
        const good = validateRecommendation({ ...complete, linkedin: "linkedin.com/in/ada" });
        expect(good.ok && good.data.linkedin).toBe("https://linkedin.com/in/ada");

        for (const linkedin of ["https://example.com/in/ada", "javascript:alert(1)", "https://linkedin.com.evil.test/in/ada"]) {
            expect(validateRecommendation({ ...complete, linkedin }).ok).toBe(false);
        }
    });
});

describe("POST /api/recommend", () => {
    it("returns 400 without permission", async () => {
        const response = await post({ ...complete, permission: false });
        expect(response.status).toBe(400);
        expect((await response.json()).errors).toEqual({ permission: "I need your OK before I can share this." });
    });

    it("returns 400 when required fields are missing", async () => {
        const response = await post({ permission: true });
        expect(response.status).toBe(400);
        expect(Object.keys((await response.json()).errors)).toEqual(["name", "role", "relationship", "recommendation"]);
    });

    it("returns 400 for a body that isn't JSON", async () => {
        const response = await POST(new Request("http://localhost/api/recommend", { method: "POST", body: "nope" }));
        expect(response.status).toBe(400);
    });

    it("pretends it worked when the honeypot is filled", async () => {
        const response = await post({ ...complete, company: "Bots Inc" });
        expect(response.status).toBe(200);
    });

    it("says it isn't ready yet for a valid note", async () => {
        const response = await post(complete);
        expect(response.status).toBe(501);
    });
});
