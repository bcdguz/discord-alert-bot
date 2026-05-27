import { mkdtemp, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { loadWatchConfig } from "./watch-config.ts";

describe("loadWatchConfig", () => {
  it("loads watch config from JSON", async () => {
    const dir = await mkdtemp(join(tmpdir(), "watch-config-"));
    const path = join(dir, "watches.json");

    await writeFile(
      path,
      JSON.stringify({
        pollIntervalMinutes: 30,
        watches: [
          {
            id: "steam-deck-oled-512gb",
            name: "Steam Deck OLED 512 GB",
            type: "product-restock",
            url: "https://store.steampowered.com/steamdeck",
            enabled: true
          }
        ]
      })
    );

    await expect(loadWatchConfig(path)).resolves.toMatchObject({
      pollIntervalMinutes: 30,
      watches: [{ id: "steam-deck-oled-512gb", enabled: true }]
    });
  });

  it("rejects invalid watch URLs", async () => {
    const dir = await mkdtemp(join(tmpdir(), "watch-config-"));
    const path = join(dir, "watches.json");

    await writeFile(
      path,
      JSON.stringify({
        pollIntervalMinutes: 60,
        watches: [
          {
            id: "bad-watch",
            name: "Bad Watch",
            type: "product-restock",
            url: "not-a-url",
            enabled: true
          }
        ]
      })
    );

    await expect(loadWatchConfig(path)).rejects.toThrow();
  });
});
