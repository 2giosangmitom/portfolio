export type ContributionDay = {
  date: string;
  count: number;
  level: number;
};

export type GitHubActivity = {
  /** Years with contributions, newest first. Empty when GitHub is unreachable. */
  years: number[];
  /** The year `days` describes. */
  year: number;
  total: number;
  days: ContributionDay[];
};
