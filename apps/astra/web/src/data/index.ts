import { createApiSource } from "./api";
import { createAuthApi, type AuthApi } from "./auth";
import type { AstraSource, User } from "./source";
import { createStaticSource } from "./static";

declare global {
  interface ImportMetaEnv {
    readonly VITE_ASTRA_SOURCE?: string;
  }
}

export interface Backend {
  auth: AuthApi | null;
  user: User | null;
  createSource(onSessionEnd: () => void): AstraSource;
}

const juryUser: User = {
  id: "jurado",
  username: "jurado",
  role: "jury",
  crew_member_id: null,
  active: true,
  created_at: new Date(0).toISOString(),
};

export function selectBackend(search = location.search): Backend {
  const params = new URLSearchParams(search);
  const requested = params.get("source") ?? import.meta.env.VITE_ASTRA_SOURCE;
  if (requested === "static") {
    return { auth: null, user: juryUser, createSource: createStaticSource };
  }
  return { auth: createAuthApi(), user: null, createSource: createApiSource };
}
