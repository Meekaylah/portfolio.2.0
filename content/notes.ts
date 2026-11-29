export type Note = {
  id: string;
  name: string;
  /** Shown under the name in the "From" list, e.g. "Manager · Company". */
  relationship: string;
  /** Shown under the signature, e.g. "Their role, Company · how you worked together". */
  role: string;
  /** e.g. "March 2026". */
  date: string;
  /** Their words, exactly as they wrote them. */
  quote: string;
  link?: { label: string; href: string };
};

/* Add notes here as they arrive. The section adapts to 0, 1 or 2+ notes. */
export const notes: Note[] = [
    {
    id: "ransom-toby",
    name: "Ransom Toby",
    relationship: "Client · TOBRANS Construction Ltd",        // shown in the "From" list
    role: "Director · TOBRANS Construction Ltd",  // shown under the signature
    date: "October 2026",                      // when they wrote it
    quote: "Michaela consistently goes beyond the brief, offering valuable insight and guidance and introducing new opportunities. She is a highly skilled, dependable and professional software engineer, and she remains my first choice for technical work. I recommend her without reservation.",
    link: { label: "View on LinkedIn", href: "https://www.linkedin.com/in/michaela-usanga/details/recommendations/" },
  },
];
