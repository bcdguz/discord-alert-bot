import type { Alert, AlertSource, WatchConfig } from "./types.ts";
import { SteamDeckOled512GbSource } from "./sources/steam-deck-oled-512gb-source.ts";

export class ProductRestockSource implements AlertSource {
  readonly id: string;
  private readonly source: AlertSource;

  constructor(
    watch: WatchConfig,
    userAgent: string
  ) {
    this.id = watch.id;
    this.source = createProductSource(watch, userAgent);
  }

  async check(): Promise<Alert[]> {
    return this.source.check();
  }
}

function createProductSource(watch: WatchConfig, userAgent: string): AlertSource {
  if (watch.id === "steam-deck-oled-512gb") {
    return new SteamDeckOled512GbSource(watch, userAgent);
  }

  throw new Error(`Unsupported product restock watch: ${watch.id}`);
}
