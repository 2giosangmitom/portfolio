import type { ForgeEvent } from "forges";
import { github } from "forges/github";
import { defineEventHandler } from "h3";
import type { ContributionDay, GitHubActivity, RepositoryActivity } from "../../shared/types/github-activity";

const githubLogin = "2giosangmitom";
const githubProvider = github();

async function fetchContributions(): Promise<ContributionDay[]> {
  const response = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${githubLogin}?y=last`,
    { signal: AbortSignal.timeout(10_000) },
  );

  if (!response.ok) return [];

  const result = (await response.json()) as { contributions?: unknown };
  if (!Array.isArray(result.contributions)) return [];

  return result.contributions.flatMap((entry: unknown) => {
    if (!entry || typeof entry !== "object") return [];

    const day = entry as Record<string, unknown>;
    if (
      typeof day.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(day.date) ||
      typeof day.count !== "number" ||
      !Number.isFinite(day.count) ||
      typeof day.level !== "number" ||
      !Number.isFinite(day.level)
    ) {
      return [];
    }

    return [{
      date: day.date,
      count: Math.max(0, Math.trunc(day.count)),
      level: Math.min(4, Math.max(0, Math.round(day.level))),
    }];
  });
}

function getRepositoryActivity(events: ForgeEvent[]): RepositoryActivity[] {
  const pushes = new Map<string, RepositoryActivity>();

  for (const event of events) {
    if (event.kind !== "push" || event.isPublic === false || !event.repo) continue;

    const name = `${event.repo.owner}/${event.repo.name}`;
    const entry = pushes.get(name);

    if (entry) {
      entry.pushes++;
    } else {
      pushes.set(name, {
        name,
        href: `https://${event.repo.instance}/${name}`,
        pushes: 1,
      });
    }
  }

  return [...pushes.values()].sort((a, b) => b.pushes - a.pushes).slice(0, 3);
}

export default defineEventHandler(async (): Promise<GitHubActivity> => {
  const [contributionResult, eventResult] = await Promise.allSettled([
    fetchContributions(),
    githubProvider.users.events(githubLogin, { perPage: 100 }).page(),
  ]);

  return {
    contributions:
      contributionResult.status === "fulfilled" ? contributionResult.value : [],
    repositories:
      eventResult.status === "fulfilled" ? getRepositoryActivity(eventResult.value.items) : [],
  };
});
