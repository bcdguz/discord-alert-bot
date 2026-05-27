import { Client, Events, GatewayIntentBits } from "discord.js";
import { config } from "./config.ts";
import { commandMap } from "./commands/index.ts";
import { logger } from "./logger.ts";
import { AlertRunner, startAlertScheduler } from "./alerts/alert-runner.ts";
import { DiscordAlertNotifier } from "./alerts/discord-alert-notifier.ts";
import { LocalAlertState } from "./alerts/local-alert-state.ts";
import { ProductRestockSource } from "./alerts/product-restock-source.ts";
import { loadWatchConfig } from "./alerts/watch-config.ts";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once(Events.ClientReady, (readyClient) => {
  logger.info(`Logged in as ${readyClient.user.tag}.`);
  void startAlerts();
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

async function startAlerts() {
  try {
    const watchConfig = await loadWatchConfig(config.WATCH_CONFIG_PATH);
    const enabledWatches = watchConfig.watches.filter((watch) => watch.enabled);
    const sources = enabledWatches.map(
      (watch) => new ProductRestockSource(watch, config.SCRAPER_USER_AGENT)
    );

    if (sources.length === 0) {
      logger.warn("No enabled alert watches found.");
      return;
    }

    const state = new LocalAlertState(config.ALERT_STATE_PATH);
    await state.load();

    const notifier = new DiscordAlertNotifier(client, config.DISCORD_ALERT_CHANNEL_ID);
    const runner = new AlertRunner(sources, notifier, state);
    startAlertScheduler(runner, watchConfig.pollIntervalMinutes);

    logger.info("Started alert polling.", {
      watches: sources.length,
      pollIntervalMinutes: watchConfig.pollIntervalMinutes
    });
  } catch (error) {
    logger.error("Failed to start alert polling.", {
      error: error instanceof Error ? error.message : String(error)
    });
  }
}
