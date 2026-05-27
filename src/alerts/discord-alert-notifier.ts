import type { Client } from "discord.js";
import type { Alert, AlertNotifier } from "./types.ts";

type SendableChannel = {
  send(options: { content: string }): Promise<unknown>;
};

export class DiscordAlertNotifier implements AlertNotifier {
  constructor(
    private readonly client: Client,
    private readonly channelId: string
  ) {}

  async send(alert: Alert): Promise<void> {
    const channel = await this.client.channels.fetch(this.channelId);

    if (!isSendableChannel(channel)) {
      throw new Error(`Alert channel ${this.channelId} cannot receive messages.`);
    }

    await channel.send({
      content: formatAlert(alert)
    });
  }
}

function isSendableChannel(channel: unknown): channel is SendableChannel {
  return (
    typeof channel === "object" &&
    channel !== null &&
    "send" in channel &&
    typeof channel.send === "function"
  );
}

function formatAlert(alert: Alert) {
  const lines = [`**${alert.title}**`, alert.message];

  if (alert.url) {
    lines.push(alert.url);
  }

  return lines.join("\n");
}
