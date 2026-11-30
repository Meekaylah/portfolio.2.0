"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createDialog, DialogButton, DialogFrame, field } from "@/components/ui/Dialog";
import { honeypot, validateContact, type ContactErrors, type ContactField } from "@/lib/contact";
import type { SiteContent } from "@/content/site";

type Status = "idle" | "sending" | "sent" | "error";
type FormCopy = SiteContent["contact"]["form"];

const order: ContactField[] = ["name", "email", "message"];
const messageDialog = createDialog();

/**
 * Opens the "Leave a message" dialog. In the closing sentence it is styled
 * as a link; "Say hello" and "Tell me about your project" are solid buttons.
 */
export function MessageButton({ className, children = "leave me a message" }: { className?: string; children?: ReactNode }) {
  return (
    <DialogButton dialog={messageDialog} className={className}>
      {children}
    </DialogButton>
  );
}

/**
 * "Leave a message": a native modal dialog with a short form, rendered once
 * for the whole page. It traps focus, closes on Esc and returns focus to the
 * button that opened it.
 */
export function MessageDialog({ copy, email }: { copy: FormCopy; email: string }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const sentHeading = useRef<HTMLHeadingElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [reason, setReason] = useState("");

  const messageLabel = copy.reasons.find((r) => r.value === reason)?.messageLabel ?? copy.defaultMessageLabel;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const values = Object.fromEntries(new FormData(event.currentTarget));

    const result = validateContact(values);
    if (!result.ok) {
      setErrors(result.errors);
      const first = order.find((name) => result.errors[name]);
      if (first) (event.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }

    setErrors({});
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.data, [honeypot]: values[honeypot] ?? "" }),
      });
      if (response.status === 400) {
        const body = (await response.json().catch(() => ({}))) as { errors?: ContactErrors };
        if (body.errors) {
          setErrors(body.errors);
          setStatus("idle");
          return;
        }
      }
      if (!response.ok) throw new Error(String(response.status));
      setStatus("sent");
      form.current?.reset();
      setReason("");
      requestAnimationFrame(() => sentHeading.current?.focus());
    } catch {
      setStatus("error");
    }
  }

  const describedBy = (name: ContactField) => (errors[name] ? `${id}-${name}-error` : undefined);
  const errorText = (name: ContactField) =>
    errors[name] && (
      <p id={`${id}-${name}-error`} className="mt-1.5 text-caption text-rose">
        {errors[name]}
      </p>
    );
  const border = (name: ContactField) => (errors[name] ? "border-rose" : "border-line");

  return (
    <DialogFrame
      dialog={messageDialog}
      title={copy.title}
      onClose={() => setStatus((current) => (current === "sent" || current === "error" ? "idle" : current))}
    >
      {status === "sent" ? (
        <div className="mt-4">
          <h3 ref={sentHeading} tabIndex={-1} className="text-title">
            Sent.
          </h3>
          <p className="mt-2 text-body text-ink-soft" role="status">
            {copy.sent}
          </p>
          <button type="button" className="btn mt-6" onClick={messageDialog.close}>
            Done
          </button>
        </div>
      ) : (
        <form ref={form} noValidate className="mt-2" onSubmit={submit}>
          <p className="text-small text-ink-soft">{copy.intro}</p>

          <div className="mt-5 flex flex-col gap-4">
            <div>
              <label htmlFor={`${id}-name`} className="text-small font-medium">
                Name
              </label>
              <input
                id={`${id}-name`}
                name="name"
                autoComplete="name"
                autoFocus
                required
                aria-invalid={!!errors.name}
                aria-describedby={describedBy("name")}
                className={`mt-1.5 ${field} ${border("name")}`}
              />
              {errorText("name")}
            </div>

            <div>
              <label htmlFor={`${id}-email`} className="text-small font-medium">
                Email
              </label>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                aria-invalid={!!errors.email}
                aria-describedby={describedBy("email")}
                className={`mt-1.5 ${field} ${border("email")}`}
              />
              {errorText("email")}
            </div>

            <fieldset>
              <legend className="text-small font-medium">I&apos;m…</legend>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {copy.reasons.map((option) => (
                  <label
                    key={option.value}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-button border-[1.5px] border-line bg-paper px-3.5 text-small transition-colors duration-150 hover:border-ink has-checked:border-ink has-checked:bg-blush has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-pink"
                  >
                    <input
                      type="radio"
                      name="reason"
                      value={option.value}
                      checked={reason === option.value}
                      onChange={() => setReason(option.value)}
                      className="size-3.5 accent-ink"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor={`${id}-message`} className="text-small font-medium">
                {messageLabel}
              </label>
              <textarea
                id={`${id}-message`}
                name="message"
                rows={5}
                required
                aria-invalid={!!errors.message}
                aria-describedby={describedBy("message")}
                className={`mt-1.5 block resize-y ${field} ${border("message")}`}
              />
              {errorText("message")}
            </div>

            {/* Hidden from people; bots that fill it in are ignored */}
            <div aria-hidden="true" className="absolute left-[-9999px] size-px overflow-hidden">
              <label htmlFor={`${id}-${honeypot}`}>Company</label>
              <input id={`${id}-${honeypot}`} name={honeypot} tabIndex={-1} autoComplete="off" />
            </div>
          </div>

          {status === "error" && (
            <p role="alert" className="mt-5 text-small text-rose">
              Sorry, that didn&apos;t send. Please try again in a moment, or email me at{" "}
              <a href={`mailto:${email}`} className="link-mark">
                {email}
              </a>
              .
            </p>
          )}

          <div className="mt-6 flex items-center gap-4">
            <button type="submit" className="btn disabled:opacity-70" disabled={status === "sending"} aria-disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send"}
            </button>
            <p aria-live="polite" className="sr-only">
              {status === "sending" ? "Sending your message" : ""}
            </p>
          </div>
        </form>
      )}
    </DialogFrame>
  );
}
