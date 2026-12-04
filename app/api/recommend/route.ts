import { honeypot } from "@/lib/contact";
import { validateRecommendation } from "@/lib/recommend";

const maxBytes = 10_000;

/* POST /api/recommend: validates the note again on the server and quietly
   drops anything that filled the honeypot. Opening the pull request that
   adds it to the site is still to come. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) {
    return Response.json({ error: "Note too large" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  /* A bot filled the hidden field: pretend it worked, send nothing */
  if (body && typeof body === "object" && (body as Record<string, unknown>)[honeypot]) {
    return Response.json({ ok: true });
  }

  const result = validateRecommendation(body);
  if (!result.ok) return Response.json({ errors: result.errors }, { status: 400 });

  /* TODO (Michaela): open a pull request that adds result.data to
     content/notes.json, using Octokit and the server-only GITHUB_TOKEN.
       1. Get the sha of main's latest commit
       2. Create a branch from that sha
       3. Read content/notes.json from the branch
       4. Add the new entry
       5. Commit the updated file to the branch
       6. Open a pull request into main
     Then return { ok: true } and drop the 501 below. */
    //  START HERE
  return Response.json({ error: "Not ready yet" }, { status: 501 });
}
