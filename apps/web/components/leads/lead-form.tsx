"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";
import { submitLead, type LeadState } from "@/app/actions/lead";
import { CONSENT_TEXT } from "@/lib/leads/submit-text";
import { BUDGETS, TIMELINES } from "@/lib/leads/options";
import { formatPhone, validateField, validateFields, type FieldName } from "@/lib/leads/validate";
import { callHref } from "@/lib/contact-links-client";
import { siteConfig } from "@/site.config";
import { usePageWhatsApp } from "@/components/contact/page-messages";
import type { FormType } from "@/lib/leads/submit-text";

type Option = { value: string; label: string };

type Props = {
  formType: FormType;
  sourcePage: string;
  /** Pre-selected service; when set, the service is fixed by the page and sent as a hidden field. */
  service?: string;
  services?: Option[];
  areas?: Option[];
  /** Calculator summary sent as the message (calculator form). */
  message?: string;
  submitLabel?: string;
  /** Compact layout for asides. */
  compact?: boolean;
  /** Project slug, for the site-visit form on a project page. */
  project?: string;
  /** Accessible name for the form, e.g. "Book a site visit". */
  label?: string;
  /** Plain-language note of what is sent with the form, e.g. the calculator result. */
  sendsNote?: string;
};

type Errors = Partial<Record<FieldName, string>>;
/** "offline" is client-only: the request never reached the server (or the answer never came back). */
type FormState = LeadState | { status: "offline" };

const OPTIONAL: FieldName[] = ["email", "service", "area", "budgetRange", "timeline", "message"];

function Field({
  label,
  name,
  error,
  hint,
  note,
  optional,
  children,
}: {
  label: string;
  name: FieldName;
  error?: string;
  /** Shown under a valid field, e.g. the number we will call. */
  hint?: string | null;
  /** Always-visible helper text under the label. */
  note?: string;
  optional?: boolean;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = useId();
  const msgId = `${id}-msg`;
  const noteId = `${id}-note`;
  const describe = [note ? noteId : null, error || hint ? msgId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="font-semibold text-navy">
        {label}
        {optional && <span className="font-normal text-slate"> (optional)</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describe })}
      {note && (
        <p id={noteId} className="mt-1 text-sm text-slate">
          {note}
        </p>
      )}
      {error ? (
        <p id={msgId} data-field-error={name} className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-error">
          <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" fill="currentColor">
            <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm-.75 3.5h1.5v5h-1.5zm0 6.25h1.5v1.5h-1.5z" />
          </svg>
          {error}
        </p>
      ) : hint ? (
        <p id={msgId} data-field-hint={name} className="mt-1.5 flex items-start gap-1.5 text-sm text-success">
          <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Next.js signals a server-action redirect with a thrown error; let it through so navigation happens. */
const isRedirect = (e: unknown) =>
  typeof e === "object" && e !== null && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_REDIRECT");

async function sendLead(prev: FormState, data: FormData): Promise<FormState> {
  try {
    return await submitLead(prev as LeadState, data);
  } catch (e) {
    if (isRedirect(e)) throw e;
    // Network failure or no answer: keep everything typed and offer a retry. Never resubmit automatically.
    return { status: "offline" };
  }
}

/**
 * One form for every lead entry point (redesign guide section 16). Name, mobile number and the
 * approved consent stay visible; the optional details sit behind "Add property details" and keep
 * their values when collapsed. Each field is checked as the visitor leaves it and re-checked live
 * while they fix it, using the server's own rules and wording; the server validates again. On a
 * failure the entries are kept and the visitor can retry, call or use WhatsApp.
 */
export function LeadForm({ formType, sourcePage, service, services, areas, message, submitLabel, compact, project, label, sendsNote }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendLead, { status: "idle" });
  const { chat } = usePageWhatsApp();
  const full = formType === "consultation";
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const detailsId = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [phoneHint, setPhoneHint] = useState<string | null>(null);
  /** Counts rejected submit attempts; focus moves to the first error only when it changes. */
  const [attempts, setAttempts] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  /** Service chosen before arriving (/contact?service=resale), shown once as an editable summary. */
  const [preset, setPreset] = useState<Option | null>(null);
  /** Names of optional details that have a value, so the visitor sees what will be sent. */
  const [filled, setFilled] = useState<string[]>([]);

  const showServiceSelect = !service && Boolean(services);
  const hasDetails = full || showServiceSelect;

  // Fields this form actually shows, in screen order (for "focus the first problem").
  const checked: FieldName[] = full
    ? ["name", "phone", "email", "service", "area", "budgetRange", "timeline", "message", "consent"]
    : showServiceSelect
      ? ["name", "phone", "service", "consent"]
      : ["name", "phone", "consent"];

  const describeFilled = () => {
    const form = formRef.current;
    if (!form) return;
    const names: string[] = [];
    for (const n of OPTIONAL) {
      const el = form.elements.namedItem(n);
      if (el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && el.type !== "hidden")) {
        if (el.value.trim() !== "") names.push(form.querySelector(`label[for="${el.id}"]`)?.firstChild?.textContent?.trim() ?? n);
      }
    }
    setFilled(names);
  };

  // Arriving from the home page picker (/contact?service=resale) pre-selects that service.
  useEffect(() => {
    if (service || !services) return;
    const wanted = new URLSearchParams(window.location.search).get("service");
    const select = formRef.current?.querySelector<HTMLSelectElement>('select[name="service"]');
    const match = services.find((s) => s.value === wanted);
    if (wanted && select && match) {
      select.value = match.value;
      setPreset(match);
      describeFilled();
    }
  }, [service, services]);

  // Server-side rejections use the same inline messages.
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.status === "invalid") {
      setErrors(state.errors as Errors);
      if (OPTIONAL.some((n) => (state.errors as Errors)[n])) setDetailsOpen(true);
      setAttempts((n) => n + 1);
    }
  }

  useEffect(() => {
    if (!attempts) return;
    const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (first) first.focus();
    else summaryRef.current?.focus();
  }, [attempts]);

  useEffect(() => {
    if (state.status === "failed" || state.status === "offline") summaryRef.current?.focus();
  }, [state]);

  const valueOf = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) =>
    el instanceof HTMLInputElement && el.type === "checkbox" ? (el.checked ? "on" : undefined) : el.value;

  const check = (name: FieldName, value: unknown) => {
    const msg = validateField(name, value);
    setErrors((e) => ({ ...e, [name]: msg }));
    if (name === "phone") setPhoneHint(msg ? null : formatPhone(String(value ?? "")));
    return msg;
  };

  const onBlur = (e: React.FocusEvent<HTMLFormElement>) => {
    const el = e.target as unknown as HTMLInputElement;
    const name = el.name as FieldName;
    if (!checked.includes(name) || el.type === "checkbox") return;
    // Moving to the submit button: submitting checks every field, and an error appearing now
    // would push the button away from the pointer mid-press.
    if (e.relatedTarget instanceof HTMLButtonElement && e.relatedTarget.type === "submit") return;
    if (!touched[name] && el.value === "") return;
    setTouched((t) => ({ ...t, [name]: true }));
    check(name, valueOf(el));
  };

  const onChange = (e: React.ChangeEvent<HTMLFormElement>) => {
    const el = e.target as unknown as HTMLInputElement;
    const name = el.name as FieldName;
    if (!checked.includes(name)) return;
    if (OPTIONAL.includes(name)) describeFilled();
    if (name === "service" && preset && el.value !== preset.value) setPreset(null);
    if (el.type === "checkbox" || el.tagName === "SELECT" || touched[name] || errors[name]) check(name, valueOf(el));
    else if (name === "phone") setPhoneHint(formatPhone(el.value));
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return; // one request at a time
    const data = new FormData(e.currentTarget);
    const values = Object.fromEntries(checked.map((n) => [n, data.get(n) ?? undefined]));
    const found = validateFields(values, checked);
    setTouched(Object.fromEntries(checked.map((n) => [n, true])));
    setErrors(found);
    if (Object.keys(found).length) {
      if (OPTIONAL.some((n) => found[n])) setDetailsOpen(true);
      setAttempts((n) => n + 1);
      return;
    }
    startTransition(() => action(data));
  };

  const changeService = () => {
    setDetailsOpen(true);
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLSelectElement>('select[name="service"]')?.focus());
  };

  const errorCount = Object.values(errors).filter(Boolean).length;
  const showSummary = Boolean(attempts && errorCount);
  const problem = state.status === "failed" || state.status === "offline";

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={onSubmit}
      onBlur={onBlur}
      onChange={onChange}
      noValidate
      aria-label={label}
      aria-busy={pending}
      className={compact ? "space-y-4" : "space-y-5"}
      data-testid={`lead-form-${formType}`}
    >
      <div ref={summaryRef} tabIndex={-1} className="focus:outline-none">
        <p role="alert" className={showSummary ? "rounded-md border border-error bg-white px-3 py-2 text-sm font-semibold text-error" : "sr-only"}>
          {showSummary ? `Please check ${errorCount === 1 ? "the highlighted field" : `the ${errorCount} highlighted fields`}.` : ""}
        </p>
        {problem && (
          <div role="alert" data-testid="lead-failed" className="nh-notice mt-2 !border-error">
            <p className="font-semibold text-navy">
              {state.status === "offline" ? "We couldn't reach our server, so your request wasn't sent." : "We couldn't submit the form just now."}
            </p>
            <p className="mt-1 text-slate">
              Your details are still here. Try again, or reach us directly and we&apos;ll pick it up from there.
            </p>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              <a href={callHref} className="nh-link font-semibold">
                Call {siteConfig.phone}
              </a>
              <a href={chat} target="_blank" rel="noopener" className="nh-link font-semibold">
                WhatsApp us
              </a>
            </p>
          </div>
        )}
      </div>
      <input type="hidden" name="formType" value={formType} />
      <input type="hidden" name="sourcePage" value={sourcePage} />
      {service && <input type="hidden" name="service" value={service} />}
      {message !== undefined && <input type="hidden" name="message" value={message} />}
      {project && <input type="hidden" name="project" value={project} />}
      {/* Honeypot: hidden from people and screen readers; bots fill it in. Name avoids autofill. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name="nh_hp_extra" tabIndex={-1} autoComplete="new-password" defaultValue="" />
        </label>
      </div>

      {preset && (
        <div className="nh-notice flex flex-wrap items-center justify-between gap-x-4 gap-y-1 !py-3">
          <p>
            <span className="text-slate">Looking for: </span>
            <span className="font-semibold text-navy">{preset.label}</span>
          </p>
          <button type="button" onClick={changeService} className="nh-link min-h-11 font-semibold">
            Change<span className="sr-only"> what you are looking for</span>
          </button>
        </div>
      )}

      <div className={full && !compact ? "grid gap-5 sm:grid-cols-2" : "space-y-4"}>
        <Field label="Your name" name="name" error={errors.name}>
          {(p) => <input {...p} name="name" type="text" required maxLength={80} autoComplete="name" className="nh-field" />}
        </Field>
        <Field
          label="Mobile number"
          name="phone"
          note="10-digit Indian mobile number"
          error={errors.phone}
          hint={!errors.phone && phoneHint ? `We'll call ${phoneHint}` : null}
        >
          {(p) => <input {...p} name="phone" type="tel" required inputMode="tel" autoComplete="tel-national" maxLength={16} className="nh-field" />}
        </Field>
        {formType === "site-visit" && (
          <Field label="Preferred visit date" name="visitDate" error={errors.visitDate} optional>
            {(p) => <input {...p} name="visitDate" type="date" min={new Date().toISOString().slice(0, 10)} className="nh-field" />}
          </Field>
        )}
      </div>

      {hasDetails && (
        <div>
          <details
            open={detailsOpen}
            onToggle={(e) => setDetailsOpen((e.currentTarget as HTMLDetailsElement).open)}
            className="group/details"
          >
            <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-2 font-semibold text-teal [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="w-4 text-lg leading-none group-open/details:hidden">
                +
              </span>
              <span aria-hidden="true" className="hidden w-4 text-lg leading-none group-open/details:inline">
                −
              </span>
              <span className="underline underline-offset-[3px]">Add property details</span>
              <span className="font-normal text-slate">(optional)</span>
            </summary>
          <div id={detailsId} className="mt-3">
            <div className={full && !compact ? "grid gap-5 sm:grid-cols-2" : "space-y-4"}>
              {full && (
                <Field label="Email" name="email" error={errors.email} optional>
                  {(p) => <input {...p} name="email" type="email" maxLength={120} autoComplete="email" className="nh-field" />}
                </Field>
              )}
              {showServiceSelect && (
                <Field label="What are you looking for?" name="service" error={errors.service} optional>
                  {(p) => (
                    <select {...p} name="service" defaultValue="" className="nh-field">
                      <option value="">Not sure yet</option>
                      {services!.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              )}
              {full && areas && (
                <Field label="Preferred area" name="area" error={errors.area} optional>
                  {(p) => (
                    <select {...p} name="area" defaultValue="" className="nh-field">
                      <option value="">Open to suggestions</option>
                      {areas.map((a) => (
                        <option key={a.value} value={a.label}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              )}
              {full && (
                <Field label="Budget" name="budgetRange" error={errors.budgetRange} optional>
                  {(p) => (
                    <select {...p} name="budgetRange" defaultValue="" className="nh-field">
                      <option value="">Prefer to discuss</option>
                      {BUDGETS.map((b) => (
                        <option key={b.value} value={b.value}>
                          {b.label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              )}
              {full && (
                <Field label="When do you plan to buy?" name="timeline" error={errors.timeline} optional>
                  {(p) => (
                    <select {...p} name="timeline" defaultValue="" className="nh-field">
                      <option value="">Not decided</option>
                      {TIMELINES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              )}
            </div>
            {full && (
              <div className="mt-5">
                <Field label="Anything else we should know?" name="message" error={errors.message} optional>
                  {(p) => <textarea {...p} name="message" rows={4} maxLength={2000} className="nh-field" />}
                </Field>
              </div>
            )}
          </div>
          </details>
          <p className="mt-1 text-sm text-slate" aria-live="polite">
            {filled.length > 0 ? `Also sent: ${filled.join(", ")}.` : "Only the details you fill in are sent."}
          </p>
        </div>
      )}

      {sendsNote && <p className="text-sm text-slate">{sendsNote}</p>}

      <div>
        <label className="flex items-start gap-3 text-sm text-slate">
          <input
            type="checkbox"
            name="consent"
            required
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? `${formType}-consent-err` : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 accent-navy aria-[invalid=true]:outline-2 aria-[invalid=true]:outline-offset-2 aria-[invalid=true]:outline-error"
          />
          <span>
            {CONSENT_TEXT.split("privacy policy")[0]}
            <a href="/privacy-policy" target="_blank" rel="noopener" className="nh-link">
              privacy policy
            </a>
            {CONSENT_TEXT.split("privacy policy")[1]}
          </span>
        </label>
        {errors.consent && (
          <p id={`${formType}-consent-err`} data-field-error="consent" className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-error">
            <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" fill="currentColor">
              <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm-.75 3.5h1.5v5h-1.5zm0 6.25h1.5v1.5h-1.5z" />
            </svg>
            {errors.consent}
          </p>
        )}
      </div>

      <button type="submit" disabled={pending} aria-busy={pending} className={`nh-btn nh-btn-primary w-full ${compact ? "" : "sm:w-auto"}`}>
        {pending ? "Sending…" : problem ? "Try again" : (submitLabel ?? "Request a free call")}
      </button>
      <p role="status" className="sr-only">
        {pending ? "Sending your request" : ""}
      </p>
      <p className="text-sm text-slate">Consultations are always free. We&apos;ll get back to you by phone or WhatsApp.</p>
    </form>
  );
}
