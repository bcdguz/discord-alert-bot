import type { Alert, AlertSource, WatchConfig } from "./types.ts";

export class ProductRestockSource implements AlertSource {
  readonly id: string;

  constructor(private readonly watch: WatchConfig) {
    this.id = watch.id;
  }

  async check(): Promise<Alert[]> {
    // Skeleton only. The first real implementation will check Steam Deck OLED availability.
    return [];
  }
}
