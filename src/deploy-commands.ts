import { REST, Routes } from "discord.js";
import { config } from "./config.ts";
import { commands } from "./commands/index.ts";
import { logger } from "./logger.ts";

const rest = new REST({ version: "10" }).setToken(config.DISCORD_TOKEN);
const body = commands.map((command) => command.data.toJSON());

if (config.DISCORD_GUILD_ID) {
  await rest.put(Routes.applicationGuildCommands(config.DISCORD_CLIENT_ID, config.DISCORD_GUILD_ID), { body });
  logger.info(`Deployed ${body.length} guild command(s).`);
} else {
  await rest.put(Routes.applicationCommands(config.DISCORD_CLIENT_ID), { body });
  logger.info(`Deployed ${body.length} global command(s).`);
}
