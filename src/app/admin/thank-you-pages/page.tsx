import type { Metadata } from "next";
import { ExternalLink, LogOut, Save } from "lucide-react";
import { Section } from "@/components/ui";
import { adminEnabled, isAdmin } from "@/lib/admin-auth";
import { getThankYouPages, THANK_YOU_PAGES } from "@/lib/thank-you";
import { login, logout, save } from "./actions";

export const metadata: Metadata = { title: "Thank-you pages settings", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Search = Promise<{ saved?: string; error?: string; page?: string }>;

const ERRORS: Record<string, string> = {
  password: "Wrong password.",
  session: "Your login expired. Please log in again.",
  invalid: "Each page needs a message and a WhatsApp link starting with https://chat.whatsapp.com/ or https://wa.me/.",
};

export default async function ThankYouSettings({ searchParams }: { searchParams: Search }) {
  const q = await searchParams;
  const error = q.error && ERRORS[q.error];
  const badLabel = q.page && THANK_YOU_PAGES.find((p) => p.slug === q.page)?.label;

  if (!adminEnabled()) {
    return (
      <Section>
        <p className="mx-auto max-w-xl text-center text-muted">Settings are switched off on this server (no ADMIN_PASSWORD set).</p>
      </Section>
    );
  }

  if (!(await isAdmin())) {
    return (
      <Section tone="cream" className="min-h-[60vh]">
        <form action={login} className="mx-auto grid max-w-sm gap-4 rounded-lg bg-white p-8 shadow-soft">
          <h1 className="text-2xl text-forest">Thank-you pages settings</h1>
          {error && <p className="text-sm text-red-700">{error}</p>}
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required autoFocus className="input" autoComplete="current-password" />
          </div>
          <button className="btn btn-forest">Log in</button>
        </form>
      </Section>
    );
  }

  const pages = await getThankYouPages();
  return (
    <Section tone="cream">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl text-forest">Thank-you pages settings</h1>
          <form action={logout}>
            <button className="btn btn-sm btn-ghost">
              <LogOut size={16} /> Log out
            </button>
          </form>
        </div>
        {q.saved && <p className="mb-4 rounded-sm bg-leaf/10 p-3 text-forest">Saved. The pages show the new text now.</p>}
        {error && (
          <p className="mb-4 rounded-sm bg-red-50 p-3 text-red-700">
            {error}
            {badLabel ? ` (${badLabel})` : ""} Nothing was saved.
          </p>
        )}
        <form action={save} className="grid gap-6">
          {pages.map((p) => (
            <fieldset key={p.slug} className="grid gap-4 rounded-lg bg-white p-6 shadow-soft">
              <legend className="sr-only">{p.label}</legend>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl text-forest">{p.label}</h2>
                <a href={`/${p.slug}/`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-sm text-forest hover:underline">
                  /{p.slug}/ <ExternalLink size={14} />
                </a>
              </div>
              <div className="field">
                <label htmlFor={`${p.slug}.message`}>Message</label>
                <textarea id={`${p.slug}.message`} name={`${p.slug}.message`} defaultValue={p.message} required rows={3} maxLength={1000} className="input" />
              </div>
              <div className="field">
                <label htmlFor={`${p.slug}.whatsapp`}>WhatsApp group link</label>
                <input id={`${p.slug}.whatsapp`} name={`${p.slug}.whatsapp`} type="url" defaultValue={p.whatsapp} required className="input" placeholder="https://chat.whatsapp.com/…" />
              </div>
            </fieldset>
          ))}
          <button className="btn btn-forest justify-self-start">
            <Save size={16} /> Save all
          </button>
        </form>
      </div>
    </Section>
  );
}
