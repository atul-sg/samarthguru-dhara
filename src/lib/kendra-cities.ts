/** The cities that have a Dhyan Kendra, each with its own page (/centres/<city>/) for searches such as "meditation centre in Nagpur". */
import type { Kendra } from "./cal";
import { slugify } from "./format";

export type KendraCity = { slug: string; city: string; /** The city, with its state when another city has the same name. */ label: string; region: string; country: string; kendras: Kendra[] };

const NO_STATE = "State not set";
const tidy = (s?: string) => (s || "").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").replace(/\s*,\s*/g, ", ").replace(/\s+/g, " ").trim();

export function kendraCities(kendras: Kendra[]): KendraCity[] {
  const cities = new Map<string, KendraCity>();
  for (const k of kendras) {
    const city = tidy(k.city);
    if (!city || !slugify(city) || k.name?.trim().toUpperCase() === "ONLINE" || city.toUpperCase() === "ONLINE") continue;
    const country = tidy(k.country?.name);
    const state = tidy(k.state?.name);
    const region = state && state !== NO_STATE ? state : country;
    const key = `${city}|${region}`.toLowerCase();
    const found = cities.get(key);
    if (found) found.kendras.push(k);
    else cities.set(key, { slug: slugify(city), city, label: city, region, country, kendras: [k] });
  }
  const all = [...cities.values()];
  // Two cities of the same name (Bilaspur) each carry their state.
  const same = (slug: string) => all.filter((c) => c.slug === slug).length > 1;
  const twice = new Set(all.map((c) => c.slug).filter(same));
  for (const c of all)
    if (twice.has(c.slug)) {
      c.slug = `${c.slug}-${slugify(c.region)}`;
      c.label = `${c.city}, ${c.region}`;
    }
  return all.sort((a, b) => a.region.localeCompare(b.region) || a.city.localeCompare(b.city));
}

export const cityPath = (c: Pick<KendraCity, "slug">) => `/centres/${c.slug}/`;
