import { readFile } from "node:fs/promises";
import { z } from "zod";
import type { WatchFileConfig } from "./types.ts";

const watchConfigSchema = z.object({
  pollIntervalMinutes: z.number().int().positive().default(60),
  watches: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        type: z.literal("product-restock"),
        url: z.string().url(),
        enabled: z.boolean().default(true)
      })
    )
    .default([])
});

export async function loadWatchConfig(path: string): Promise<WatchFileConfig> {
  const raw = await readFile(path, "utf8");
  return watchConfigSchema.parse(JSON.parse(raw));
}
