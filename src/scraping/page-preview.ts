import * as cheerio from "cheerio";
import { request } from "undici";
import { config } from "../config.ts";

export type PagePreview = {
  url: string;
  title: string;
  description: string;
};

export async function scrapePagePreview(inputUrl: string): Promise<PagePreview> {
  const url = normalizeHttpUrl(inputUrl);
  const response = await request(url, {
    headers: {
      "user-agent": config.SCRAPER_USER_AGENT,
      accept: "text/html,application/xhtml+xml"
    },
    maxRedirections: 3
  });

  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error(`HTTP ${response.statusCode}`);
  }

  const contentType = response.headers["content-type"];
  if (typeof contentType === "string" && !contentType.includes("text/html")) {
    throw new Error(`Expected HTML, received ${contentType}`);
  }

  const html = await response.body.text();
  const $ = cheerio.load(html);

  return {
    url,
    title: cleanText($("meta[property='og:title']").attr("content") ?? $("title").first().text()),
    description: cleanText(
      $("meta[property='og:description']").attr("content") ??
        $("meta[name='description']").attr("content") ??
        ""
    )
  };
}

function normalizeHttpUrl(input: string) {
  let url: URL;

  try {
    url = new URL(input);
  } catch {
    throw new Error("Invalid URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Only HTTP and HTTPS URLs are supported.");
  }

  return url.toString();
}

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}
