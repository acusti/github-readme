export interface LanguageData {
  name: string;
  color: string;
  size: number;
}

const LANGS_QUERY = `
query userLangs($login: String!) {
  user(login: $login) {
    repositories(ownerAffiliations: OWNER, isFork: false, first: 100, orderBy: {direction: DESC, field: SIZE}) {
      nodes {
        languages(first: 10, orderBy: {direction: DESC, field: SIZE}) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
  }
}`;

export async function fetchTopLanguages(
  username: string,
  token: string,
  exclude: string[] = [],
  langsCount: number = 5,
): Promise<LanguageData[]> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "github-readme-stats-worker",
    },
    body: JSON.stringify({ query: LANGS_QUERY, variables: { login: username } }),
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

  const excludeSet = new Set(exclude.map((e) => e.toLowerCase()));
  const langMap = new Map<string, { color: string; size: number }>();

  for (const repo of user.repositories.nodes) {
    for (const edge of repo.languages.edges) {
      const name = edge.node.name;
      if (excludeSet.has(name.toLowerCase())) continue;
      const existing = langMap.get(name);
      if (existing) {
        existing.size += edge.size;
      } else {
        langMap.set(name, { color: edge.node.color || "#858585", size: edge.size });
      }
    }
  }

  return Array.from(langMap.entries())
    .map(([name, { color, size }]) => ({ name, color, size }))
    .sort((a, b) => b.size - a.size)
    .slice(0, langsCount);
}
