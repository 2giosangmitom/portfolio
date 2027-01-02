import { defineEventHandler, getQuery } from "h3";
import { defineCachedFunction } from "nitro/cache";
import type { ContributionDay, GitHubActivity } from "../../shared/types/github-activity";
import { GITHUB_LOGIN, useGitHub } from "../utils/github";

const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];

type ContributionYears = {
  user: { contributionsCollection: { contributionYears: number[] } };
};

type ContributionCalendar = {
  user: {
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: number;
        weeks: {
          contributionDays: {
            date: string;
            contributionCount: number;
            contributionLevel: string;
          }[];
        }[];
      };
    };
  };
};

const getYears = defineCachedFunction(
  async (): Promise<number[]> => {
    const data = await useGitHub().graphql<ContributionYears>(
      `query($login: String!) {
        user(login: $login) {
          contributionsCollection { contributionYears }
        }
      }`,
      { login: GITHUB_LOGIN },
    );
    return data.user.contributionsCollection.contributionYears;
  },
  { name: "github-years", maxAge: 60 * 60 },
);

const getYear = defineCachedFunction(
  async (year: number): Promise<{ total: number; days: ContributionDay[] }> => {
    const data = await useGitHub().graphql<ContributionCalendar>(
      `query($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays { date contributionCount contributionLevel }
              }
            }
          }
        }
      }`,
      {
        login: GITHUB_LOGIN,
        from: `${year}-01-01T00:00:00Z`,
        to: `${year}-12-31T23:59:59Z`,
      },
    );
    const calendar = data.user.contributionsCollection.contributionCalendar;
    return {
      total: calendar.totalContributions,
      days: calendar.weeks.flatMap((week) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          level: Math.max(0, LEVELS.indexOf(day.contributionLevel)),
        })),
      ),
    };
  },
  { name: "github-year", maxAge: 60 * 30 },
);

export default defineEventHandler(async (event): Promise<GitHubActivity> => {
  const requested = Number(getQuery(event).year);
  const years = await getYears().catch(() => [] as number[]);
  const year = years.includes(requested) ? requested : (years[0] ?? new Date().getFullYear());

  if (!years.length) return { years, year, total: 0, days: [] };

  const calendar = await getYear(year).catch(() => ({ total: 0, days: [] as ContributionDay[] }));
  return { years, year, total: calendar.total, days: calendar.days };
});
