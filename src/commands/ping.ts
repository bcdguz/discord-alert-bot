import { SlashCommandBuilder } from "discord.js";
import type { BotCommand } from "./index.ts";

export const pingCommand: BotCommand = {
  data: new SlashCommandBuilder().setName("ping").setDescription("Check bot latency."),
  async execute(interaction) {
    const sentAt = Date.now();
    await interaction.reply({ content: "Pong.", ephemeral: true });
    const latency = Date.now() - sentAt;
    await interaction.editReply(`Pong. Discord API latency: ${interaction.client.ws.ping}ms. Round trip: ${latency}ms.`);
  }
};
