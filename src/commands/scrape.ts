import { SlashCommandBuilder } from "discord.js";
import type { BotCommand } from "./index.ts";
import { scrapePagePreview } from "../scraping/page-preview.ts";

export const scrapeCommand: BotCommand = {
  data: new SlashCommandBuilder()
    .setName("scrape")
    .setDescription("Fetch a lightweight preview from a public web page.")
    .addStringOption((option) =>
      option
        .setName("url")
        .setDescription("The public URL to inspect.")
        .setRequired(true)
    ),
  async execute(interaction) {
    const url = interaction.options.getString("url", true);
    await interaction.deferReply({ ephemeral: true });

    try {
      const preview = await scrapePagePreview(url);
      await interaction.editReply({
        content: [
          `**${preview.title || "Untitled page"}**`,
          preview.description ? preview.description : "No description metadata found.",
          "",
          preview.url
        ].join("\n")
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown scraping error.";
      await interaction.editReply(`I could not scrape that page: ${message}`);
    }
  }
};
