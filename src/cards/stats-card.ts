import { renderCard } from "../common/card";
import { icons } from "../common/icons";
import { Theme } from "../common/themes";
import { kFormatter } from "../common/utils";
import { UserStats } from "../fetchers/stats";

interface StatsCardOptions {
  theme: Theme;
  hide?: string[];
  show_icons?: boolean;
  hide_border?: boolean;
  hide_title?: boolean;
  hide_rank?: boolean;
  custom_title?: string;
  line_height?: number;
  border_radius?: number;
}

function renderStatItem(
  icon: string,
  label: string,
  value: string,
  index: number,
  showIcon: boolean,
  lineHeight: number,
  theme: Theme,
): string {
  const y = 12.5 + index * lineHeight;
  const iconSvg = showIcon
    ? `<svg class="icon" viewBox="0 0 16 16" width="16" height="16" x="0" y="${y - 12.75}">${icon}</svg>`
    : "";
  const textX = showIcon ? 25 : 0;

  return `
    <g transform="translate(0, 0)" style="animation: fadeIn 0.3s ease-in-out forwards; animation-delay: ${150 + index * 150}ms; opacity: 0;">
      ${iconSvg}
      <text class="stat" x="${textX}" y="${y}">${label}:</text>
      <text class="stat-value bold" x="170" y="${y}">${value}</text>
    </g>`;
}

function renderRankCircle(rank: { level: string; percentile: number }, theme: Theme): string {
  const progress = 100 - rank.percentile;
  const circumference = 2 * Math.PI * 40;
  const dashoffset = circumference - (progress / 100) * circumference;

  return `
    <g transform="translate(370, 65)">
      <circle cx="0" cy="0" r="40" fill="none" stroke="#${theme.border_color}" stroke-width="4" opacity="0.2"/>
      <circle cx="0" cy="0" r="40" fill="none" stroke="#${theme.icon_color}" stroke-width="6"
        stroke-dasharray="${circumference}" stroke-dashoffset="${dashoffset}"
        stroke-linecap="round" transform="rotate(-90)"
        style="animation: growIn 0.6s ease-in-out forwards;"/>
      <text class="stat bold" x="0" y="-8" text-anchor="middle" dominant-baseline="central" fill="#${theme.text_color}" style="font-size: 43px;">${rank.level}</text>
      <text class="stat" x="0" y="23" text-anchor="middle" fill="#${theme.text_color}" style="font-size: 11px;">Top ${rank.percentile}%</text>
    </g>`;
}

export function renderStatsCard(stats: UserStats, options: StatsCardOptions): string {
  const {
    theme,
    hide = [],
    show_icons = true,
    hide_rank = false,
    line_height = 25,
  } = options;

  const hideSet = new Set(hide.map((h) => h.toLowerCase()));

  const statItems: { icon: string; label: string; value: string }[] = [];

  if (!hideSet.has("stars"))
    statItems.push({ icon: icons.star, label: "Total Stars", value: kFormatter(stats.totalStars) });
  if (!hideSet.has("commits"))
    statItems.push({ icon: icons.commits, label: "Total Commits", value: kFormatter(stats.totalCommits) });
  if (!hideSet.has("prs"))
    statItems.push({ icon: icons.prs, label: "Total PRs", value: kFormatter(stats.totalPRs) });
  if (!hideSet.has("issues"))
    statItems.push({ icon: icons.issues, label: "Total Issues", value: kFormatter(stats.totalIssues) });
  if (!hideSet.has("contribs"))
    statItems.push({ icon: icons.contribs, label: "Contributed to", value: kFormatter(stats.contributedTo) });

  const itemsBody = statItems
    .map((item, i) => renderStatItem(item.icon, item.label, item.value, i, show_icons, line_height, theme))
    .join("\n");

  const height = Math.max(195, 45 + statItems.length * line_height + 45);

  const rankSection = hide_rank ? "" : renderRankCircle(stats.rank, theme);

  const body = `
    <g transform="translate(25, 30)">
      ${itemsBody}
    </g>
    ${rankSection}`;

  return renderCard(body, {
    width: 440,
    height,
    title: `${stats.name}’s GitHub Stats`,
    theme,
    hide_border: options.hide_border,
    hide_title: options.hide_title,
    border_radius: options.border_radius,
    custom_title: options.custom_title,
  });
}
