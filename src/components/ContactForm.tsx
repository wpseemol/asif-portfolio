"use client";

import { FormEvent, useState } from "react";

export default function ContactForm() {
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

  if (sent) {
    return (
      <div className="border border-[var(--border)] bg-[var(--bg)] p-8 md:p-10">
        <p className="font-[family-name:var(--font-display)] text-2xl text-[var(--fg)]">
          Thanks — message noted
        </p>
        <p className="mt-3 text-[var(--fg-muted)]">
          This is a demo form. For now, please reach out on{" "}
          <a
            href="https://www.facebook.com/asif.iqbol.suzon.2025"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--sage-bright)] underline"
          >
            Facebook
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="border border-[var(--border)] bg-[var(--bg)] p-8 md:p-10"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <label className="block text-sm text-[var(--fg-muted)]">
          Name
          <input
            required
            name="name"
            type="text"
            className="mt-2 w-full border border-[var(--border)] bg-transparent px-3 py-3 text-[var(--fg)] outline-none focus:border-[var(--sage)]"
            placeholder="Your name"
          />
        </label>
        <label className="block text-sm text-[var(--fg-muted)]">
          Email
          <input
            required
            name="email"
            type="email"
            className="mt-2 w-full border border-[var(--border)] bg-transparent px-3 py-3 text-[var(--fg)] outline-none focus:border-[var(--sage)]"
            placeholder="you@company.com"
          />
        </label>
      </div>
      <label className="mt-6 block text-sm text-[var(--fg-muted)]">
        Service
        <select
          name="service"
          className="mt-2 w-full border border-[var(--border)] bg-transparent px-3 py-3 text-[var(--fg)] outline-none focus:border-[var(--sage)]"
          defaultValue="Graphic Design"
        >
          <option>Graphic Design</option>
          <option>Video Editing</option>
          <option>Content Creator</option>
          <option>Not sure yet</option>
        </select>
      </label>
      <label className="mt-6 block text-sm text-[var(--fg-muted)]">
        Project details
        <textarea
          required
          name="message"
          rows={5}
          className="mt-2 w-full resize-y border border-[var(--border)] bg-transparent px-3 py-3 text-[var(--fg)] outline-none focus:border-[var(--sage)]"
          placeholder="Tell me about your company and what you need..."
        />
      </label>
      <button
        type="submit"
        className="mt-8 inline-flex items-center bg-[var(--sage)] px-7 py-3.5 text-sm font-medium tracking-wide text-[#e8e4dc] transition-colors hover:bg-[var(--sage-bright)]"
      >
        Send message
      </button>
    </form>
  );
}
