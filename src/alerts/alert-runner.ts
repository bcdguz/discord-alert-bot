import type { AlertNotifier, AlertSource } from "./types.ts";
import { LocalAlertState } from "./local-alert-state.ts";
import { logger } from "../logger.ts";

export class AlertRunner {
  private running = false;

  constructor(
    private readonly sources: AlertSource[],
    private readonly notifier: AlertNotifier,
    private readonly state: LocalAlertState
  ) {}

  async runOnce(): Promise<void> {
    if (this.running) {
      logger.warn("Skipping alert run because the previous run is still active.");
      return;
    }

    this.running = true;

    try {
      for (const source of this.sources) {
        await this.checkSource(source);
      }
    } finally {
      this.running = false;
    }
  }

  private async checkSource(source: AlertSource): Promise<void> {
    try {
      const alerts = await source.check();

      for (const alert of alerts) {
        if (this.state.hasSent(alert.id)) {
          logger.info("Skipping duplicate alert.", { alertId: alert.id });
          continue;
        }

        await this.notifier.send(alert);
        await this.state.markSent(alert.id);
        logger.info("Sent alert.", { alertId: alert.id, sourceId: source.id });
      }
    } catch (error) {
      logger.error("Alert source failed.", {
        sourceId: source.id,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }
}

export function startAlertScheduler(runner: AlertRunner, intervalMinutes: number): NodeJS.Timeout {
  void runner.runOnce();
  return setInterval(() => {
    void runner.runOnce();
  }, intervalMinutes * 60 * 1000);
}
