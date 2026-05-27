import { Client, Events, GatewayIntentBits } from "discord.js";
import { config } from "./config.ts";
import { commandMap } from "./commands/index.ts";
import { logger } from "./logger.ts";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once(Events.ClientReady, (readyClient) => {
  logger.info(`Logged in as ${readyClient.user.tag}.`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) {
    return;
  }

  const command = commandMap.get(interaction.commandName);
  if (!command) {
    await interaction.reply({ content: "Unknown command.", ephemeral: true });
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    logger.error("Command failed.", {
      command: interaction.commandName,
      error: error instanceof Error ? error.message : String(error)
    });

    const content = "Something went wrong while running that command.";
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(content);
    } else {
      await interaction.reply({ content, ephemeral: true });
    }
  }
});

await client.login(config.DISCORD_TOKEN);
