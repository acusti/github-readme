import { renderCard } from "../common/card";
import { Theme } from "../common/themes";
import { LanguageData } from "../fetchers/top-langs";
import { measureText } from "../common/utils";

interface TopLangsOptions {
  theme: Theme;
  hide_border?: boolean;
  hide_title?: boolean;
  border_radius?: number;
  custom_title?: string;
  layout?: "normal" | "compact";
  card_width?: number;
}

function renderNormalLayout(langs: LanguageData[], theme: Theme, cardWidth: number): { body: string; height: number } {
  const totalSize = langs.reduce((acc, l) => acc + l.size, 0);

  const items = langs.map((lang, i) => {
    const percent = ((lang.size / totalSize) * 100).toFixed(1);
    const y = i * 40;
    return `
      <g transform="translate(0, ${y})" style="animation: fadeIn 0.3s ease-in-out forwards; animation-delay: ${150 + i * 150}ms; opacity: 0;">
        <circle cx="5" cy="6" r="5" fill="${lang.color}"/>
        <text class="stat" x="15" y="10" style="font-size: 12px;">${lang.name}</text>
        <text class="stat" x="${cardWidth - 70}" y="10" style="font-size: 12px;">${percent}%</text>
      </g>`;
  });

  return {
    body: `<g transform="translate(25, 30)">${items.join("\n")}</g>`,
    height: 45 + langs.length * 40 + 10,
  };
}

function renderCompactLayout(langs: LanguageData[], theme: Theme, cardWidth: number): { body: string; height: number } {
  const totalSize = langs.reduce((acc, l) => acc + l.size, 0);
  const barWidth = cardWidth - 50;

  // Progress bar segments
  let barOffset = 0;
  const barSegments = langs.map((lang) => {
    const width = (lang.size / totalSize) * barWidth;
    const segment = `<rect x="${barOffset}" y="0" width="${width}" height="8" fill="${lang.color}" rx="0"/>`;
    barOffset += width;
    return segment;
  });

  // Wrap bar in rounded clip
  const bar = `
    <g transform="translate(25, 30)">
      <defs>
        <clipPath id="langBar"><rect x="0" y="0" width="${barWidth}" height="8" rx="5"/></clipPath>
      </defs>
      <g clip-path="url(#langBar)">${barSegments.join("")}</g>
    </g>`;

  // Language labels in a flowing layout
  let x = 0;
  let y = 0;
  const maxWidth = barWidth;
  const labels = langs.map((lang, i) => {
    const percent = ((lang.size / totalSize) * 100).toFixed(1);
    const labelText = `${lang.name} ${percent}%`;
    const textWidth = measureText(labelText, 12) + 20;

    if (x + textWidth > maxWidth && x > 0) {
      x = 0;
      y += 20;
    }

    const label = `
      <g transform="translate(${x}, ${y})" style="animation: fadeIn 0.3s ease-in-out forwards; animation-delay: ${150 + i * 150}ms; opacity: 0;">
        <circle cx="5" cy="6" r="5" fill="${lang.color}"/>
        <text class="stat" x="14" y="10" style="font-size: 11px;">${lang.name} ${percent}%</text>
      </g>`;

    x += textWidth;
    return label;
  });

  return {
    body: `${bar}<g transform="translate(25, 48)">${labels.join("")}</g>`,
    height: 70 + y + 45,
  };
}

export function renderTopLangsCard(langs: LanguageData[], options: TopLangsOptions): string {
  const {
    theme,
    layout = "normal",
    card_width = 300,
  } = options;

  if (langs.length === 0) {
    const body = `<g transform="translate(25, 40)"><text class="stat" x="0" y="0">No languages found</text></g>`;
    return renderCard(body, { width: card_width, height: 100, title: "Most Used Languages", theme, ...options });
  }

  const { body, height } =
    layout === "compact"
      ? renderCompactLayout(langs, theme, card_width)
      : renderNormalLayout(langs, theme, card_width);

  return renderCard(body, {
    width: card_width,
    height,
    title: "Most Used Languages",
    theme,
    hide_border: options.hide_border,
    hide_title: options.hide_title,
    border_radius: options.border_radius,
    custom_title: options.custom_title,
  });
}
