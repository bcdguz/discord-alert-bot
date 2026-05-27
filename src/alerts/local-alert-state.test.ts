import { mkdtemp, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { LocalAlertState } from "./local-alert-state.ts";

describe("LocalAlertState", () => {
  it("starts empty when the state file does not exist", async () => {
    const dir = await mkdtemp(join(tmpdir(), "alert-state-"));
    const state = new LocalAlertState(join(dir, "state.json"));

    await state.load();

    expect(state.hasSent("alert-1")).toBe(false);
  });

  it("persists sent alert ids", async () => {
    const dir = await mkdtemp(join(tmpdir(), "alert-state-"));
    const path = join(dir, "nested", "state.json");
    const state = new LocalAlertState(path);

    await state.load();
    await state.markSent("alert-1");
    await state.markSent("alert-1");

    expect(state.hasSent("alert-1")).toBe(true);
    await expect(readFile(path, "utf8")).resolves.toContain("alert-1");
  });
});
