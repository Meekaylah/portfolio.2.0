/* The recommendation form's shape and rules, shared by the form (for instant
   feedback) and the route handler (which never trusts the browser). The
   hidden honeypot field is the same one the contact form uses. */

export const relationships = ["Manager", "Colleague", "Client", "Mentor", "Other"] as const;
export type Relationship = (typeof relationships)[number];

export type Recommendation = {
  name: string;
  /** Role and company, e.g. "Director, Company". */
  role: string;
  relationship: Relationship;
  /** Optional, e.g. "2024 to 2025". */
  when: string;
  recommendation: string;
  /** Optional. Always an https://…linkedin.com address when present. */
  linkedin: string;
  permission: true;
};

export type RecommendField = keyof Recommendation;
export type RecommendErrors = Partial<Record<RecommendField, string>>;

export const limits = { name: 100, role: 120, when: 60, recommendation: 800, linkedin: 200 };

/* This ends up as a link on the site, so only a real LinkedIn address will do */
function linkedinUrl(value: string) {
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.protocol === "https:" && /(^|\.)linkedin\.com$/.test(url.hostname) ? url.href : null;
  } catch {
    return null;
  }
}

export function validateRecommendation(
  input: unknown,
): { ok: true; data: Recommendation } | { ok: false; errors: RecommendErrors } {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const text = (key: string) => (typeof raw[key] === "string" ? (raw[key] as string).trim() : "");

  const name = text("name");
  const role = text("role");
  const relationship = relationships.find((option) => option === text("relationship"));
  const when = text("when");
  const recommendation = text("recommendation");
  const linkedin = text("linkedin") && linkedinUrl(text("linkedin"));
  /* A ticked checkbox is "on" in a form and true in JSON */
  const permission = raw.permission === true || raw.permission === "on";

  const errors: RecommendErrors = {};
  if (!name) errors.name = "Please tell me your name.";
  else if (name.length > limits.name) errors.name = `Please keep your name under ${limits.name} characters.`;

  if (!role) errors.role = "Please add your role and company.";
  else if (role.length > limits.role) errors.role = `Please keep this under ${limits.role} characters.`;

  if (!relationship) errors.relationship = "Please pick how we worked together.";

  if (when.length > limits.when) errors.when = `Please keep this under ${limits.when} characters.`;

  if (!recommendation) errors.recommendation = "Please write a sentence or two.";
  else if (recommendation.length > limits.recommendation)
    errors.recommendation = `Please keep it under ${limits.recommendation} characters.`;

  if (linkedin === null || linkedin.length > limits.linkedin)
    errors.linkedin = "That doesn't look like a LinkedIn profile link.";

  if (!permission) errors.permission = "I need your OK before I can share this.";

  if (Object.keys(errors).length || !relationship || linkedin === null) return { ok: false, errors };
  return { ok: true, data: { name, role, relationship, when, recommendation, linkedin, permission: true } };
}
