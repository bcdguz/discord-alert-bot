import type {
  ChatInputCommandInteraction,
  RESTPostAPIChatInputApplicationCommandsJSONBody
} from "discord.js";
import { pingCommand } from "./ping.ts";
import { scrapeCommand } from "./scrape.ts";

export type BotCommand = {
  data: {
    name: string;
    toJSON(): RESTPostAPIChatInputApplicationCommandsJSONBody;
  };
  execute(interaction: ChatInputCommandInteraction): Promise<void>;
};

export const commands = [pingCommand, scrapeCommand] satisfies BotCommand[];

export const commandMap = new Map(commands.map((command) => [command.data.name, command]));
