export type ContributionDay = {
  date: string;
  count: number;
  level: number;
};

export type RepositoryActivity = {
  name: string;
  href: string;
  pushes: number;
};

export type GitHubActivity = {
  contributions: ContributionDay[];
  repositories: RepositoryActivity[];
};
