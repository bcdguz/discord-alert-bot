export type AlertSeverity = "info" | "success" | "warning" | "error";

export type Alert = {
  id: string;
  sourceId: string;
  title: string;
  message: string;
  url?: string;
  severity: AlertSeverity;
  createdAt: Date;
};

export type WatchConfig = {
  id: string;
  name: string;
  type: "product-restock";
  url: string;
  enabled: boolean;
};

export type WatchFileConfig = {
  pollIntervalMinutes: number;
  watches: WatchConfig[];
};

export type AlertSource = {
  id: string;
  check(): Promise<Alert[]>;
};

export type AlertNotifier = {
  send(alert: Alert): Promise<void>;
};
