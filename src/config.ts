import "dotenv/config";
import { z } from "zod";

const configSchema = z.object({
  DISCORD_TOKEN: z.string().min(1),
  DISCORD_CLIENT_ID: z.string().min(1),
  DISCORD_ALERT_CHANNEL_ID: z.string().min(1),
  DISCORD_GUILD_ID: z.string().min(1).optional(),
  SCRAPER_USER_AGENT: z.string().min(1).default("discord-scraper-bot/0.1"),
  WATCH_CONFIG_PATH: z.string().min(1).default("config/watches.json"),
  ALERT_STATE_PATH: z.string().min(1).default("data/alert-state.json")
});

export const config = configSchema.parse(process.env);
