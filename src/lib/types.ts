export interface User {
  userId: string;
  email: string;
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  userId: string;
  discordAlerts: boolean;
  createdAt: string;
}

export interface Monitor {
  id: string;
  projectId: string;
  name: string;
  url: string;
  intervalSeconds: number;
  isActive: boolean;
  lastCheckedAt: string | null;
  // Absent right after creating a monitor
  lastCheck?: { isUp: boolean; checkedAt: string } | null;
}

export interface Check {
  id: string;
  isUp: boolean;
  statusCode: number | null;
  responseTimeMs: number | null;
  error: string | null;
  checkedAt: string;
}

export interface Incident {
  id: string;
  startedAt: string;
  resolvedAt: string | null;
  cause: string | null;
}

export interface PublicStatus {
  name: string;
  slug: string;
  monitors: Array<{
    id: string;
    name: string;
    intervalSeconds: number;
    checks: Array<{
      isUp: boolean;
      checkedAt: string;
      responseTimeMs: number | null;
    }>;
  }>;
}
