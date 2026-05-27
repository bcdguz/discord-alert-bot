import * as cheerio from "cheerio";

export type SteamDeckAvailability = {
  available: boolean;
  evidence: string;
};

const productPattern = /512\s*GB\s+OLED|OLED\s+512\s*GB/i;
const unavailablePattern = /\b(out of stock|sold out|unavailable|notify me)\b/i;
const availablePattern = /\b(add to cart|buy now|in stock|available now)\b/i;

export function parseSteamDeckOled512Availability(html: string): SteamDeckAvailability {
  const $ = cheerio.load(html);
  const candidates = collectCandidateText($);

  for (const candidate of candidates) {
    if (!productPattern.test(candidate)) {
      continue;
    }

    if (unavailablePattern.test(candidate)) {
      return { available: false, evidence: candidate };
    }

    if (availablePattern.test(candidate)) {
      return { available: true, evidence: candidate };
    }
  }

  const bodyText = cleanText($("body").text());
  const productIndex = bodyText.search(productPattern);

  if (productIndex === -1) {
    return { available: false, evidence: "Steam Deck OLED 512 GB listing was not found." };
  }

  const nearbyText = bodyText.slice(productIndex, productIndex + 1200);

  if (unavailablePattern.test(nearbyText)) {
    return { available: false, evidence: nearbyText };
  }

  return {
    available: availablePattern.test(nearbyText),
    evidence: nearbyText || "Steam Deck OLED 512 GB listing was found without availability text."
  };
}

function collectCandidateText($: cheerio.CheerioAPI) {
  const candidates = new Set<string>();

  $("section, article, main, div, li").each((_, element) => {
    const text = cleanText($(element).text());

    if (text.length > 0 && text.length <= 2000) {
      candidates.add(text);
    }
  });

  return [...candidates].sort((a, b) => a.length - b.length);
}

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}
