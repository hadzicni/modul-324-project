"use client";

import { useRef, useState } from "react";

export default function ShareLink({ link }: { link: string }) {
  const [message, setMessage] = useState("");
  const linkInput = useRef<HTMLInputElement>(null);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(link);
      setMessage("Link kopiert.");
    } catch {
      // Without HTTPS, browsers do not offer the clipboard.
      linkInput.current?.select();
      setMessage("Bitte den markierten Link von Hand kopieren.");
    }
  }

  return (
    <section
      aria-labelledby="share-title"
      className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-5"
    >
      <div>
        <h2 id="share-title" className="text-lg font-semibold">
          Turnier teilen
        </h2>
        <p className="text-sm text-slate-600">
          Über den Link kann das Turnier nur angesehen werden. Er zeigt den
          Stand beim Kopieren, nach neuen Ergebnissen muss er neu kopiert
          werden.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          ref={linkInput}
          readOnly
          value={link}
          aria-label="Link zum Teilen"
          onFocus={(event) => event.target.select()}
          className="min-w-0 flex-1 rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-700"
        />
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-md border border-slate-300 px-5 py-2 font-semibold text-slate-700 hover:border-blue-700 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Link kopieren
        </button>
      </div>
      <p role="status" className="text-sm text-slate-600 empty:hidden">
        {message}
      </p>
    </section>
  );
}
