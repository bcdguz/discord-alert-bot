import { request } from "undici";
import type { Alert, AlertSource, WatchConfig } from "../types.ts";
import { parseSteamDeckOled512Availability } from "./steam-deck-oled-512gb-parser.ts";

export class SteamDeckOled512GbSource implements AlertSource {
  readonly id: string;

  constructor(
    private readonly watch: WatchConfig,
    private readonly userAgent: string
  ) {
    this.id = watch.id;
  }

  async check(): Promise<Alert[]> {
    const response = await request(this.watch.url, {
      headers: {
        "user-agent": this.userAgent,
        accept: "text/html,application/xhtml+xml"
      }
    });

    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw new Error(`Steam Deck page returned HTTP ${response.statusCode}`);
    }

    const html = await response.body.text();
    const availability = parseSteamDeckOled512Availability(html);

    if (!availability.available) {
      return [];
    }

    return [
      {
        id: `${this.watch.id}:available`,
        sourceId: this.watch.id,
        title: `${this.watch.name} may be in stock`,
        message: "The Steam product page currently shows availability text for this watch.",
        url: this.watch.url,
        severity: "success",
        createdAt: new Date()
      }
    ];
  }
}
