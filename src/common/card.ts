import { Theme } from "./themes";

export interface CardOptions {
  width?: number;
  height?: number;
  title: string;
  theme: Theme;
  hide_border?: boolean;
  hide_title?: boolean;
  border_radius?: number;
  custom_title?: string;
}

export function renderCard(body: string, opts: CardOptions): string {
  const {
    width = 440,
    height = 195,
    title,
    theme,
    hide_border = false,
    hide_title = false,
    border_radius = 4.5,
    custom_title,
  } = opts;

  const displayTitle = custom_title ?? title;
  const titleY = hide_title ? 0 : 35;

  const borderStroke = hide_border
    ? "none"
    : `#${theme.border_color}`;

  return `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <style>
    .header { font: 600 18px system-ui, 'Segoe UI', Ubuntu, sans-serif; fill: #${theme.title_color}; animation: fadeIn 0.8s ease-in-out forwards; }
    .stat { font: 600 14px system-ui, 'Segoe UI', Ubuntu, sans-serif; fill: #${theme.text_color}; }
    .stat.bold { fill: #${theme.title_color}; }
    .stat-value { font: 700 14px system-ui, 'Segoe UI', Ubuntu, sans-serif; fill: #${theme.title_color}; }
    .bold { font-weight: 700; }
    .icon { fill: #${theme.icon_color}; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes growIn { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  </style>
  <rect x="0.5" y="0.5" rx="${border_radius}" ry="${border_radius}" width="${width - 1}" height="${height - 1}" fill="#${theme.bg_color}" stroke="${borderStroke}" stroke-opacity="1"/>
  ${hide_title ? "" : `<g transform="translate(25, 35)"><text class="header" data-testid="header">${displayTitle}</text></g>`}
  <g transform="translate(0, ${titleY})">
    ${body}
  </g>
</svg>`.trim();
}
