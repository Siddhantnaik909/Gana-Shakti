"use client";

import { useState } from "react";
import {DEFAULT_CONTENT,type FormCopy} from "@/lib/site-content";

type Variant = "full" | "compact";

export function EnquiryForm({
  variant = "full",
  defaultTopic,
  products = [],
  onSuccess,
  copy = DEFAULT_CONTENT.contact.form,
}: {
  variant?: Variant;
  defaultTopic?: string;
  products?: {productId:number;quantity:number}[];
  onSuccess?: () => void;
  copy?: FormCopy;
}) {
  const topicOptions=copy.topics.length?copy.topics:[defaultTopic||"General enquiry"];
  const selectedTopic=defaultTopic&&topicOptions.includes(defaultTopic)?defaultTopic:topicOptions[0];
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("loading");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: products,
          website: data.get("website"),
          name: data.get("name"),
          company: data.get("company"),
          email: data.get("email"),
          phone: data.get("phone"),
          topic: data.get("topic") ?? selectedTopic,
          message: data.get("message"),
        }),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string; reference?: string };
      if (!response.ok || !payload.ok) throw new Error(payload.error ?? "Something went wrong");
      setStatus("done");
      setMessage(`${copy.successMessage}${payload.reference ? ` (${payload.reference})` : ""}`);
      onSuccess?.();
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Please try again.");
    }
  }

  if (variant === "compact") {
    return (
      <form onSubmit={onSubmit} className="space-y-2">
        <div className="flex overflow-hidden rounded-full border border-bone/25 bg-bone/5">
          <input
            type="email"
            name="email"
            required
            placeholder="Work email"
            aria-label="Work email"
            className="w-full bg-transparent px-4 py-2.5 text-sm text-bone outline-none placeholder:text-bone/45"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="shrink-0 bg-bone px-4 text-xs font-medium tracking-wide text-ink transition hover:bg-ember hover:text-bone disabled:opacity-60"
          >
            {status === "loading" ? "…" : "Subscribe"}
          </button>
        </div>
        <input type="hidden" name="name" value="Newsletter subscriber" />
        <input type="hidden" name="company" value="—" />
        <input type="hidden" name="topic" value="newsletter" />
        <input
          type="hidden"
          name="message"
          value="Requested the quarterly capability note and fleet pricing."
        />
        {message ? (
          <p className={`text-[11px] leading-relaxed ${status === "error" ? "text-ember-soft" : "text-bone/70"}`}>
            {message}
          </p>
        ) : null}
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card-surface rounded-xl p-5 sm:p-7">
      <div className="enquiry-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="field-label">{copy.nameLabel}</label>
          <input id="name" name="name" required className="field" placeholder={copy.namePlaceholder} />
        </div>
        <div>
          <label htmlFor="company" className="field-label">{copy.companyLabel}</label>
          <input id="company" name="company" className="field" placeholder={copy.companyPlaceholder} />
        </div>
        <div>
          <label htmlFor="email" className="field-label">{copy.emailLabel}</label>
          <input id="email" name="email" type="email" required className="field" placeholder={copy.emailPlaceholder} />
        </div>
        <div>
          <label htmlFor="phone" className="field-label">{copy.phoneLabel}</label>
          <input id="phone" name="phone" type="tel" className="field" placeholder={copy.phonePlaceholder} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="topic" className="field-label">{copy.topicLabel}</label>
          <select id="topic" name="topic" className="field" defaultValue={selectedTopic}>
            {topicOptions.map(topic=><option key={topic}>{topic}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className="field-label">{copy.messageLabel}</label>
          <textarea
            id="message"
            name="message"
            required
            rows={4}
            className="field resize-none"
            placeholder={copy.messagePlaceholder}
          />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === "loading"} className="btn btn-primary disabled:opacity-60">
          {status === "loading" ? copy.sendingLabel : copy.submitLabel}
        </button>
        <p className="text-xs text-ink-soft">{copy.footnote}</p>
      </div>
      {message ? (
        <p
          className={`mt-4 rounded-lg px-4 py-3 text-sm ${
            status === "error" ? "bg-ember/10 text-ember" : "bg-forest/8 text-forest"
          }`}
          role="status"
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
