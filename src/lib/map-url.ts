import type { Kendra } from "./cal";

export const mapUrl = (k: Kendra) =>
  "https://maps.google.com/?q=" + encodeURIComponent([k.name, k.city, k.state?.code ? k.state.name : "", k.country?.id ? k.country.name : ""].filter(Boolean).join(", "));
