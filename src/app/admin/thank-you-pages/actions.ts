"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminToken, checkPassword, isAdmin } from "@/lib/admin-auth";
import { saveThankYouPages, THANK_YOU_PAGES, validWhatsapp } from "@/lib/thank-you";

const PATH = "/admin/thank-you-pages/";

export async function login(form: FormData) {
  if (!checkPassword(String(form.get("password") || ""))) redirect(`${PATH}?error=password`);
  (await cookies()).set(ADMIN_COOKIE, adminToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin/",
    maxAge: 60 * 60 * 12,
  });
  redirect(PATH);
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin/" });
  redirect(PATH);
}

export async function save(form: FormData) {
  if (!(await isAdmin())) redirect(`${PATH}?error=session`);
  const pages = THANK_YOU_PAGES.map(({ slug }) => ({
    slug,
    message: String(form.get(`${slug}.message`) || "").trim().slice(0, 1000),
    whatsapp: String(form.get(`${slug}.whatsapp`) || "").trim(),
  }));
  const bad = pages.find((p) => !p.message || !validWhatsapp(p.whatsapp));
  if (bad) redirect(`${PATH}?error=invalid&page=${bad.slug}`);
  await saveThankYouPages(pages);
  redirect(`${PATH}?saved=1`);
}
