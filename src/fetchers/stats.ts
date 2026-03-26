export interface UserStats {
  name: string;
  totalStars: number;
  totalCommits: number;
  totalPRs: number;
  totalIssues: number;
  contributedTo: number;
  rank: { level: string; percentile: number };
}

const STATS_QUERY = `
query userInfo($login: String!) {
  user(login: $login) {
    name
    login
    contributionsCollection {
      totalCommitContributions
      restrictedContributionsCount
    }
    pullRequests(first: 1) {
      totalCount
    }
    issues(first: 1) {
      totalCount
    }
    repositoriesContributedTo(first: 1, contributionTypes: [COMMIT, ISSUE, PULL_REQUEST, REPOSITORY]) {
      totalCount
    }
    repositories(first: 100, ownerAffiliations: OWNER, orderBy: {direction: DESC, field: STARGAZERS}) {
      totalCount
      nodes {
        stargazerCount
      }
    }
  }
}`;

function calculateRank(stats: {
  commits: number;
  prs: number;
  issues: number;
  stars: number;
  contribs: number;
}): { level: string; percentile: number } {
  const { commits, prs, issues, stars, contribs } = stats;

  // Weighted score similar to the original
  const score =
    commits * 1 +
    prs * 3 +
    issues * 2 +
    stars * 1 +
    contribs * 2;

  // Approximate percentile based on score thresholds
  let percentile: number;
  let level: string;

  if (score >= 10000) { percentile = 1; level = "S+"; }
  else if (score >= 5000) { percentile = 5; level = "S"; }
  else if (score >= 2500) { percentile = 10; level = "A++"; }
  else if (score >= 1000) { percentile = 25; level = "A+"; }
  else if (score >= 500) { percentile = 35; level = "A"; }
  else if (score >= 250) { percentile = 50; level = "B+"; }
  else if (score >= 100) { percentile = 65; level = "B"; }
  else if (score >= 50) { percentile = 75; level = "C+"; }
  else { percentile = 90; level = "C"; }

  return { level, percentile };
}

export async function fetchStats(
  username: string,
  token: string,
  includeAllCommits: boolean = false,
): Promise<UserStats> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "github-readme-stats-worker",
    },
    body: JSON.stringify({ query: STATS_QUERY, variables: { login: username } }),
  });

  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }

  const json = await res.json() as any;
  if (json.errors) {
    throw new Error(json.errors[0].message);
  }

  const user = json.data.user;
  if (!user) {
    throw new Error(`User "${username}" not found`);
  }

  const totalStars = user.repositories.nodes.reduce(
    (acc: number, repo: any) => acc + repo.stargazerCount,
    0,
  );

  let totalCommits =
    user.contributionsCollection.totalCommitContributions +
    user.contributionsCollection.restrictedContributionsCount;

  // Optionally fetch lifetime commits via REST search API
  if (includeAllCommits) {
    try {
      const searchRes = await fetch(
        `https://api.github.com/search/commits?q=author:${username}`,
        {
          headers: {
            Authorization: `bearer ${token}`,
            Accept: "application/vnd.github.cloak-preview+json",
            "User-Agent": "github-readme-stats-worker",
          },
        },
      );
      if (searchRes.ok) {
        const searchData = await searchRes.json() as any;
        totalCommits = Math.max(totalCommits, searchData.total_count ?? 0);
      }
    } catch {
      // Fall back to GraphQL count
    }
  }

  const totalPRs = user.pullRequests.totalCount;
  const totalIssues = user.issues.totalCount;
  const contributedTo = user.repositoriesContributedTo.totalCount;

  const rank = calculateRank({
    commits: totalCommits,
    prs: totalPRs,
    issues: totalIssues,
    stars: totalStars,
    contribs: contributedTo,
  });

  return {
    name: user.name || user.login,
    totalStars,
    totalCommits,
    totalPRs,
    totalIssues,
    contributedTo,
    rank,
  };
}
