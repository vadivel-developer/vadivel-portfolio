"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

type ContactResponse = {
  success?: boolean;
  message?: string;
  error?: string;
  details?: string;
};

export default function ContactFormClient() {
  const [mounted, setMounted] = useState(false);

  const [values, setValues] = useState({
    name: "",
    email: "",
    mobile: "",
    message: "",
  });

  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isValid =
    values.name.trim().length >= 3 && values.name.trim().length <= 100 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) &&
    /^[0-9+\-\s()]{10,24}$/.test(values.mobile.trim()) && /^\d{10,15}$/.test(values.mobile.replace(/\D/g,"")) &&
    values.message.trim().length >= 3 && values.message.trim().length <= 4000;

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    setStatus("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isValid) {
      setStatus("Please fill all fields correctly.");
      return;
    }

    try {
      setIsSubmitting(true);
      setStatus("Sending message...");

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          mobile: values.mobile.trim(),
          message: values.message.trim(),
          website: String(new FormData(event.currentTarget).get("website")||""),
        }),
      });

      let data: ContactResponse = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (!response.ok) {
        const errorMessage = data.details
          ? `${data.error || "Unable to send message."} Reason: ${data.details}`
          : data.error || "Unable to send message. Please try again.";

        setStatus(errorMessage);
        return;
      }

      setValues({
        name: "",
        email: "",
        mobile: "",
        message: "",
      });

      setStatus(data.message || "Message sent successfully.");
    } catch (error) {
      console.error("Contact form error:", error);
      setStatus("Unable to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!mounted) {
    return (
      <div
        className="min-h-[420px]"
        suppressHydrationWarning
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="portfolio-contact-form p-0" aria-label="Portfolio contact form"
      noValidate
      suppressHydrationWarning
    >
      <input name="website" type="text" hidden tabIndex={-1} autoComplete="off" aria-hidden="true"/><div className="grid gap-5">
        <div>
          <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold text-[var(--heading)]">Name <span aria-hidden="true">*</span></label>

          <input
            id="contact-name" name="name" required maxLength={100}
            value={values.name}
            onChange={handleChange}
            autoComplete="name"
            suppressHydrationWarning
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
            placeholder="Your name"
          />
        </div>

        <div>
          <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold text-[var(--heading)]">Email <span aria-hidden="true">*</span></label>

          <input
            id="contact-email" name="email" required maxLength={254}
            type="email"
            value={values.email}
            onChange={handleChange}
            autoComplete="email"
            suppressHydrationWarning
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
            placeholder="your@email.com"
          />
        </div>

        <div>
          <label htmlFor="contact-mobile" className="mb-2 block text-sm font-semibold text-[var(--heading)]">Mobile Number <span aria-hidden="true">*</span></label>

          <input
            id="contact-mobile" name="mobile" required maxLength={24}
            type="tel"
            value={values.mobile}
            onChange={handleChange}
            autoComplete="tel"
            suppressHydrationWarning
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
            placeholder="Your phone number"
          />
        </div>

        <div>
          <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold text-[var(--heading)]">Message <span aria-hidden="true">*</span></label>

          <textarea
            id="contact-message" name="message" required maxLength={4000}
            value={values.message}
            onChange={handleChange}
            rows={5}
            autoComplete="off"
            suppressHydrationWarning
            className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
            placeholder="Tell me about your project..."
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          suppressHydrationWarning
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--button)] px-6 py-3 text-sm font-semibold text-[var(--button-text)] transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="fa-solid fa-paper-plane" />
          {isSubmitting ? "Sending..." : "Send Message"}
        </button>

        <p role="status" aria-live="polite" aria-atomic="true" className={"contact-form-status "+(status.includes("success")?"contact-status-success":status==="Sending message..."?"contact-status-progress":"contact-status-error")}>{status}</p>
      </div>
    </form>
  );
}