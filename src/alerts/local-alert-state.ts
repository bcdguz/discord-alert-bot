import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { z } from "zod";

const alertStateSchema = z.object({
  sentAlertIds: z.array(z.string()).default([])
});

type AlertStateData = z.infer<typeof alertStateSchema>;

export class LocalAlertState {
  private data: AlertStateData = { sentAlertIds: [] };

  constructor(private readonly path: string) {}

  async load(): Promise<void> {
    try {
      const raw = await readFile(this.path, "utf8");
      this.data = alertStateSchema.parse(JSON.parse(raw));
    } catch (error) {
      if (isMissingFileError(error)) {
        this.data = { sentAlertIds: [] };
        return;
      }

      throw error;
    }
  }

  hasSent(alertId: string): boolean {
    return this.data.sentAlertIds.includes(alertId);
  }

  async markSent(alertId: string): Promise<void> {
    if (this.hasSent(alertId)) {
      return;
    }

    this.data.sentAlertIds = [...this.data.sentAlertIds, alertId];
    await mkdir(dirname(this.path), { recursive: true });
    await writeFile(this.path, `${JSON.stringify(this.data, null, 2)}\n`);
  }
}

function isMissingFileError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ENOENT"
  );
}
