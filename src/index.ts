import { Hono } from "hono";
import { cache } from "hono/cache";
import { getTheme } from "./common/themes";
import { renderErrorCard } from "./cards/error-card";
import { renderStatsCard } from "./cards/stats-card";
import { renderTopLangsCard } from "./cards/top-langs-card";
import { fetchStats } from "./fetchers/stats";
import { fetchTopLanguages } from "./fetchers/top-langs";

type Bindings = {
  GITHUB_TOKEN: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// Helper to parse common query params
function parseCommonParams(url: URL) {
  const theme = getTheme(url.searchParams.get("theme") ?? undefined);
  return {
    theme,
    hide_border: url.searchParams.get("hide_border") === "true",
    hide_title: url.searchParams.get("hide_title") === "true",
    border_radius: url.searchParams.has("border_radius")
      ? Number(url.searchParams.get("border_radius"))
      : undefined,
    custom_title: url.searchParams.get("custom_title") ?? undefined,
  };
}

function svgResponse(svg: string, cacheSeconds: number = 14400): Response {
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds}`,
    },
  });
}

function errorResponse(message: string, themeParam?: string): Response {
  const theme = getTheme(themeParam ?? undefined);
  return svgResponse(renderErrorCard(message, theme), 300);
}

// Landing page
app.get("/", (c) => {
  return c.html(`<!DOCTYPE html>
<html>
<head><title>GitHub Readme Stats</title>
<style>body{font-family:system-ui;max-width:800px;margin:2rem auto;padding:0 1rem;color:#333}
code{background:#f4f4f4;padding:2px 6px;border-radius:3px;font-size:0.9em}
pre{background:#f4f4f4;padding:1rem;border-radius:6px;overflow-x:auto}
h1{border-bottom:2px solid #eee;padding-bottom:0.5rem}
img{max-width:100%;margin:1rem 0}</style>
</head>
<body>
<h1>GitHub Readme Stats</h1>
<p>Generate dynamic stats cards for your GitHub README.</p>

<h2>Stats Card</h2>
<pre><code>![Stats](${c.req.url}api?username=YOUR_USERNAME)</code></pre>

<h3>Parameters</h3>
<ul>
  <li><code>username</code> — GitHub username (required)</li>
  <li><code>theme</code> — Card theme (default, dark, radical, tokyonight, dracula, gruvbox, catppuccin-mocha, nord, solarized, github-dark, rose_pine, onedark, cobalt, transparent)</li>
  <li><code>hide</code> — Comma-separated stats to hide (stars, commits, prs, issues, contribs)</li>
  <li><code>show_icons</code> — Show icons (true/false, default: true)</li>
  <li><code>hide_border</code> — Hide border (true/false)</li>
  <li><code>hide_title</code> — Hide title (true/false)</li>
  <li><code>hide_rank</code> — Hide rank circle (true/false)</li>
  <li><code>include_all_commits</code> — Count lifetime commits (true/false)</li>
  <li><code>custom_title</code> — Custom card title</li>
</ul>

<h2>Top Languages Card</h2>
<pre><code>![Langs](${c.req.url}api/top-langs?username=YOUR_USERNAME)</code></pre>

<h3>Parameters</h3>
<ul>
  <li><code>username</code> — GitHub username (required)</li>
  <li><code>theme</code> — Card theme</li>
  <li><code>layout</code> — Layout type (normal, compact)</li>
  <li><code>langs_count</code> — Number of languages to show (1-20, default: 5)</li>
  <li><code>exclude</code> — Comma-separated languages to exclude</li>
  <li><code>card_width</code> — Card width in pixels (default: 300)</li>
  <li><code>hide_border</code> — Hide border (true/false)</li>
  <li><code>hide_title</code> — Hide title (true/false)</li>
  <li><code>custom_title</code> — Custom card title</li>
</ul>

<h2>Example</h2>
<pre><code>![Stats](${c.req.url}api?username=anuraghazra&theme=tokyonight)
![Langs](${c.req.url}api/top-langs?username=anuraghazra&layout=compact&theme=tokyonight)</code></pre>

<p>Deployed on <a href="https://workers.cloudflare.com">Cloudflare Workers</a>.</p>
</body>
</html>`);
});

// Stats card endpoint
app.get("/api", async (c) => {
  const url = new URL(c.req.url);
  const username = url.searchParams.get("username");
  const themeParam = url.searchParams.get("theme") ?? undefined;

  if (!username) {
    return errorResponse('Missing "username" query parameter', themeParam);
  }

  const token = c.env.GITHUB_TOKEN;
  if (!token) {
    return errorResponse("GITHUB_TOKEN secret not configured", themeParam);
  }

  try {
    const common = parseCommonParams(url);
    const stats = await fetchStats(
      username,
      token,
      url.searchParams.get("include_all_commits") === "true",
    );

    const svg = renderStatsCard(stats, {
      ...common,
      hide: url.searchParams.get("hide")?.split(",").map((s) => s.trim()) ?? [],
      show_icons: url.searchParams.get("show_icons") !== "false",
      hide_rank: url.searchParams.get("hide_rank") === "true",
      line_height: url.searchParams.has("line_height")
        ? Number(url.searchParams.get("line_height"))
        : undefined,
    });

    return svgResponse(svg);
  } catch (err: any) {
    return errorResponse(err.message ?? "Unknown error", themeParam);
  }
});

// Top languages endpoint
app.get("/api/top-langs", async (c) => {
  const url = new URL(c.req.url);
  const username = url.searchParams.get("username");
  const themeParam = url.searchParams.get("theme") ?? undefined;

  if (!username) {
    return errorResponse('Missing "username" query parameter', themeParam);
  }

  const token = c.env.GITHUB_TOKEN;
  if (!token) {
    return errorResponse("GITHUB_TOKEN secret not configured", themeParam);
  }

  try {
    const common = parseCommonParams(url);
    const exclude = url.searchParams.get("exclude")?.split(",").map((s) => s.trim()) ?? [];
    const langsCount = Math.min(20, Math.max(1, Number(url.searchParams.get("langs_count")) || 5));
    const cardWidth = Number(url.searchParams.get("card_width")) || 300;

    const langs = await fetchTopLanguages(username, token, exclude, langsCount);

    const svg = renderTopLangsCard(langs, {
      ...common,
      layout: (url.searchParams.get("layout") as "normal" | "compact") ?? "normal",
      card_width: cardWidth,
    });

    return svgResponse(svg);
  } catch (err: any) {
    return errorResponse(err.message ?? "Unknown error", themeParam);
  }
});

export default app;
