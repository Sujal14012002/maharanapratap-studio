import { useEffect } from "react";
import { useStudio } from "../context/StudioContext";
import { mediaUrl } from "../utils/media";

const SITE_URL = (import.meta.env.VITE_SITE_URL || "").replace(/\/$/, "");

const upsertMeta = (attr, key, content) => {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const upsertLink = (rel, href) => {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

const clean = (text = "", max = 160) => {
  const t = String(text).replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1).trim()}…` : t;
};

/**
 * Per-page SEO: <title>, description, canonical, Open Graph, Twitter and JSON-LD.
 * Pass `description` / `image` to override the studio defaults.
 */
export default function Seo({ title, description, image, path, noindex = false, jsonLd }) {
  const { studio } = useStudio() || {};

  useEffect(() => {
    const origin = SITE_URL || window.location.origin;
    const studioName = studio?.studioName || "Maharana Pratap Studio";
    const fullTitle = title ? `${title} | ${studioName}` : `${studioName} | Photography, Films & Frames`;
    const desc = clean(
      description ||
        studio?.aboutContent ||
        studio?.tagline ||
        "Premium photography, cinematic films and handcrafted frames."
    );
    const url = `${origin}${path ?? window.location.pathname}`;
    const img = image || studio?.aboutImageUrl || studio?.heroImageUrl || studio?.logoUrl;
    const imgUrl = img ? mediaUrl(img) : "";

    document.title = fullTitle;
    upsertMeta("name", "description", desc);
    upsertMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    upsertLink("canonical", url);

    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:site_name", studioName);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", desc);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:image", imgUrl);

    upsertMeta("name", "twitter:card", imgUrl ? "summary_large_image" : "summary");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", desc);
    upsertMeta("name", "twitter:image", imgUrl);

    // JSON-LD structured data
    const id = "seo-jsonld";
    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = id;
      document.head.appendChild(script);
    }
    const sameAs = [studio?.instagram, studio?.facebook, studio?.youtube].filter(Boolean);
    script.textContent = JSON.stringify(
      jsonLd || {
        "@context": "https://schema.org",
        "@type": "Photographer",
        name: studioName,
        url: origin,
        description: desc,
        image: imgUrl || undefined,
        telephone: studio?.phone || undefined,
        email: studio?.email || undefined,
        address: studio?.address || undefined,
        sameAs: sameAs.length ? sameAs : undefined,
      }
    );
  }, [studio, title, description, image, path, noindex, jsonLd]);

  return null;
}
