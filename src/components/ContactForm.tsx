"use client";

import { FormEvent, useState } from "react";
import { personal } from "@/lib/personal";
import MagneticButton from "./MagneticButton";

export default function ContactForm() {
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

  if (sent) {
    return (
      <div className="border border-(--border) bg-(--bg) p-8 md:p-10">
        <p className="font-[family-name:var(--font-display)] text-2xl text-(--fg)">
          Thanks — message noted
        </p>
        <p className="mt-3 text-(--fg-muted)">
          This is a demo form. For now, please reach out on{" "}
          <a
            href={personal.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="text-(--sage-bright) underline"
          >
            LinkedIn
          </a>
          {" or "}
          <a
            href={personal.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="text-(--sage-bright) underline"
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
      className="border border-(--border) bg-(--bg) p-8 md:p-10"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <label className="block text-sm text-(--fg-muted)">
          Name
          <input
            required
            name="name"
            type="text"
            className="mt-2 w-full border border-(--border) bg-transparent px-3 py-3 text-(--fg) outline-none focus:border-(--sage)"
            placeholder="Your name"
          />
        </label>
        <label className="block text-sm text-(--fg-muted)">
          Email
          <input
            required
            name="email"
            type="email"
            className="mt-2 w-full border border-(--border) bg-transparent px-3 py-3 text-(--fg) outline-none focus:border-(--sage)"
            placeholder="you@company.com"
          />
        </label>
      </div>
      <label className="mt-6 block text-sm text-(--fg-muted)">
        Service
        <select
          name="service"
          className="mt-2 w-full border border-(--border) bg-transparent px-3 py-3 text-(--fg) outline-none focus:border-(--sage)"
          defaultValue="Graphic Design"
        >
          <option>Digital Marketing</option>
          <option>Graphic Design</option>
          <option>Video Production & Editing</option>
          <option>UI/UX Design</option>
          <option>Branding & Brand Identity</option>
          <option>Not sure yet</option>
        </select>
      </label>
      <label className="mt-6 block text-sm text-(--fg-muted)">
        Project details
        <textarea
          required
          name="message"
          rows={5}
          className="mt-2 w-full resize-y border border-(--border) bg-transparent px-3 py-3 text-(--fg) outline-none focus:border-(--sage)"
          placeholder="Tell me about your company and what you need..."
        />
      </label>
      <MagneticButton
        type="submit"
        variant="fill"
        className="mt-8 px-7 py-3.5 text-sm font-medium tracking-wide"
      >
        Send message
      </MagneticButton>
    </form>
  );
}
