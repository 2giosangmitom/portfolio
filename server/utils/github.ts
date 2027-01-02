import { github } from "forges/github";
import { useRuntimeConfig } from "nuxt/server";

// One provider for the whole server. The token stays server-side; without
// one, public reads (events) still work and GraphQL calls will fail soft.
export function useGitHub() {
  const { githubToken } = useRuntimeConfig();
  return github({
    auth: githubToken ? { type: "token", token: githubToken } : undefined,
    readOnly: true,
    userAgent: "2giosangmitom-portfolio",
  });
}

export const GITHUB_LOGIN = "2giosangmitom";
