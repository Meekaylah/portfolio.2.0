"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createDialog, DialogButton, DialogFrame, field } from "@/components/ui/Dialog";
import { honeypot } from "@/lib/contact";
import { limits, relationships, validateRecommendation, type RecommendErrors, type RecommendField } from "@/lib/recommend";
import type { SiteContent } from "@/content/site";

type Status = "idle" | "sending" | "sent" | "unready" | "error";

const order: RecommendField[] = ["name", "role", "relationship", "when", "recommendation", "linkedin", "permission"];
const recommendDialog = createDialog();

/** Opens the "Leave a note" dialog. Styled as a link in the Kind words section. */
export function RecommendButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <DialogButton dialog={recommendDialog} className={className}>
      {children}
    </DialogButton>
  );
}

/**
 * "Leave a note": the recommendation form, rendered once for the whole page.
 * Adding ?recommend to the address opens it straight away.
 */
export function RecommendDialog({ copy, email, linkedin }: { copy: SiteContent["words"]; email: string; linkedin: string }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const sentHeading = useRef<HTMLHeadingElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<RecommendErrors>({});
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("recommend")) recommendDialog.show();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const values = Object.fromEntries(new FormData(event.currentTarget));

    const result = validateRecommendation(values);
    if (!result.ok) {
      setErrors(result.errors);
      const first = order.find((name) => result.errors[name]);
      const input = first && event.currentTarget.elements.namedItem(first);
      /* A group of radios comes back as a list: focus the first one */
      ((input instanceof RadioNodeList ? input[0] : input) as HTMLElement | null)?.focus();
      return;
    }

    setErrors({});
    setStatus("sending");
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.data, [honeypot]: values[honeypot] ?? "" }),
      });
      if (response.status === 400) {
        const body = (await response.json().catch(() => ({}))) as { errors?: RecommendErrors };
        if (body.errors) {
          setErrors(body.errors);
          setStatus("idle");
          return;
        }
      }
      if (response.status === 501) {
        setStatus("unready");
        return;
      }
      if (!response.ok) throw new Error(String(response.status));
      setStatus("sent");
      form.current?.reset();
      setAllowed(false);
      requestAnimationFrame(() => sentHeading.current?.focus());
    } catch {
      setStatus("error");
    }
  }

  const describedBy = (name: RecommendField, hint?: string) =>
    [hint, errors[name] && `${id}-${name}-error`].filter(Boolean).join(" ") || undefined;
  const errorText = (name: RecommendField) =>
    errors[name] && (
      <p id={`${id}-${name}-error`} className="mt-1.5 text-caption text-rose">
        {errors[name]}
      </p>
    );
  const border = (name: RecommendField) => (errors[name] ? "border-rose" : "border-line");
  const optional = <span className="font-normal text-ink-muted"> (optional)</span>;

  return (
    <DialogFrame
      dialog={recommendDialog}
      title={copy.form.title}
      onClose={() => setStatus((current) => (current === "sending" ? current : "idle"))}
    >
      {status === "sent" ? (
        <div className="mt-4">
          <h3 ref={sentHeading} tabIndex={-1} className="text-title">
            Sent.
          </h3>
          <p className="mt-2 text-body text-ink-soft" role="status">
            {copy.form.sent}
          </p>
          <button type="button" className="btn mt-6" onClick={recommendDialog.close}>
            Done
          </button>
        </div>
      ) : (
        <form ref={form} noValidate className="mt-2" onSubmit={submit}>
          <p className="text-small text-ink-soft">{copy.form.intro}</p>

          <div className="mt-5 flex flex-col gap-4">
            <div>
              <label htmlFor={`${id}-name`} className="text-small font-medium">
                Full name
              </label>
              <input
                id={`${id}-name`}
                name="name"
                autoComplete="name"
                autoFocus
                required
                maxLength={limits.name}
                aria-invalid={!!errors.name}
                aria-describedby={describedBy("name")}
                className={`mt-1.5 ${field} ${border("name")}`}
              />
              {errorText("name")}
            </div>

            <div>
              <label htmlFor={`${id}-role`} className="text-small font-medium">
                Role and company
              </label>
              <input
                id={`${id}-role`}
                name="role"
                autoComplete="organization-title"
                required
                maxLength={limits.role}
                aria-invalid={!!errors.role}
                aria-describedby={describedBy("role")}
                className={`mt-1.5 ${field} ${border("role")}`}
              />
              {errorText("role")}
            </div>

            <fieldset aria-describedby={describedBy("relationship")}>
              <legend className="text-small font-medium">How we worked together</legend>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {relationships.map((option) => (
                  <label
                    key={option}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-button border-[1.5px] border-line bg-paper px-3.5 text-small transition-colors duration-150 hover:border-ink has-checked:border-ink has-checked:bg-blush has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-pink"
                  >
                    <input type="radio" name="relationship" value={option} required className="size-3.5 accent-ink" />
                    {option}
                  </label>
                ))}
              </div>
              {errorText("relationship")}
            </fieldset>

            <div>
              <label htmlFor={`${id}-when`} className="text-small font-medium">
                When we worked together{optional}
              </label>
              <input
                id={`${id}-when`}
                name="when"
                placeholder={copy.form.whenPlaceholder}
                maxLength={limits.when}
                aria-invalid={!!errors.when}
                aria-describedby={describedBy("when")}
                className={`mt-1.5 ${field} ${border("when")}`}
              />
              {errorText("when")}
            </div>

            <div>
              <label htmlFor={`${id}-recommendation`} className="text-small font-medium">
                Recommendation
              </label>
              <p id={`${id}-recommendation-hint`} className="mt-1 text-caption text-ink-muted">
                {copy.form.recommendationHint}
              </p>
              <textarea
                id={`${id}-recommendation`}
                name="recommendation"
                rows={5}
                required
                maxLength={limits.recommendation}
                aria-invalid={!!errors.recommendation}
                aria-describedby={describedBy("recommendation", `${id}-recommendation-hint`)}
                className={`mt-1.5 block resize-y ${field} ${border("recommendation")}`}
              />
              {errorText("recommendation")}
            </div>

            <div>
              <label htmlFor={`${id}-linkedin`} className="text-small font-medium">
                LinkedIn profile URL{optional}
              </label>
              <input
                id={`${id}-linkedin`}
                name="linkedin"
                type="url"
                autoComplete="url"
                maxLength={limits.linkedin}
                aria-invalid={!!errors.linkedin}
                aria-describedby={describedBy("linkedin")}
                className={`mt-1.5 ${field} ${border("linkedin")}`}
              />
              {errorText("linkedin")}
            </div>

            <div>
              <label className="flex min-h-11 cursor-pointer items-start gap-2.5 py-1.5 text-small">
                <input
                  type="checkbox"
                  name="permission"
                  required
                  checked={allowed}
                  onChange={(event) => setAllowed(event.target.checked)}
                  aria-invalid={!!errors.permission}
                  aria-describedby={describedBy("permission")}
                  className="mt-1 size-3.5 flex-none accent-ink"
                />
                {copy.form.permission}
              </label>
              {errorText("permission")}
            </div>

            {/* Hidden from people; bots that fill it in are ignored */}
            <div aria-hidden="true" className="absolute left-[-9999px] size-px overflow-hidden">
              <label htmlFor={`${id}-${honeypot}`}>Company</label>
              <input id={`${id}-${honeypot}`} name={honeypot} tabIndex={-1} autoComplete="off" />
            </div>
          </div>

          {(status === "unready" || status === "error") && (
            <p role="alert" className="mt-5 text-small text-rose">
              {status === "unready" ? (
                <>
                  {copy.form.notReady} For now, you can{" "}
                  <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label={copy.invite.linkedinAriaLabel} className="link-mark">
                    {copy.invite.linkedin}
                  </a>{" "}
                  or email it to me at{" "}
                </>
              ) : (
                <>Sorry, that didn&apos;t send. Please try again in a moment, or email me at </>
              )}
              <a href={`mailto:${email}`} className="link-mark">
                {email}
              </a>
              .
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="submit"
              className="btn disabled:opacity-70"
              disabled={!allowed || status === "sending"}
              aria-describedby={allowed ? undefined : `${id}-submit-hint`}
            >
              {status === "sending" ? "Sending…" : "Send"}
            </button>
            {!allowed && (
              <p id={`${id}-submit-hint`} className="text-caption text-ink-muted">
                {copy.form.submitHint}
              </p>
            )}
            <p aria-live="polite" className="sr-only">
              {status === "sending" ? "Sending your note" : ""}
            </p>
          </div>
        </form>
      )}
    </DialogFrame>
  );
}
