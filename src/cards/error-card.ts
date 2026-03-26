import { Theme } from "../common/themes";
import { escapeHtml } from "../common/utils";

export function renderErrorCard(message: string, theme: Theme): string {
  const safeMessage = escapeHtml(message);
  return `
<svg width="495" height="120" viewBox="0 0 495 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <style>
    .header { font: 600 18px system-ui, 'Segoe UI', Ubuntu, sans-serif; fill: #${theme.title_color}; }
    .error { font: 400 14px system-ui, 'Segoe UI', Ubuntu, sans-serif; fill: #${theme.text_color}; }
  </style>
  <rect x="0.5" y="0.5" rx="4.5" ry="4.5" width="494" height="119" fill="#${theme.bg_color}" stroke="#${theme.border_color}"/>
  <g transform="translate(25, 35)">
    <text class="header">Something went wrong</text>
  </g>
  <g transform="translate(25, 65)">
    <text class="error">${safeMessage}</text>
  </g>
</svg>`.trim();
}
