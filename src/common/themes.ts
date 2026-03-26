export interface Theme {
  title_color: string;
  icon_color: string;
  text_color: string;
  bg_color: string;
  border_color: string;
}

export const themes: Record<string, Theme> = {
  default: {
    title_color: "2f80ed",
    icon_color: "4c71f2",
    text_color: "434d58",
    bg_color: "fffefe",
    border_color: "e4e2e2",
  },
  dark: {
    title_color: "fff",
    icon_color: "79ff97",
    text_color: "9f9f9f",
    bg_color: "151515",
    border_color: "e4e2e2",
  },
  radical: {
    title_color: "fe428e",
    icon_color: "f8d847",
    text_color: "a9fef7",
    bg_color: "141321",
    border_color: "e4e2e2",
  },
  tokyonight: {
    title_color: "70a5fd",
    icon_color: "bf91f3",
    text_color: "38bdae",
    bg_color: "1a1b27",
    border_color: "e4e2e2",
  },
  dracula: {
    title_color: "ff6e96",
    icon_color: "79dafa",
    text_color: "f8f8f2",
    bg_color: "282a36",
    border_color: "e4e2e2",
  },
  gruvbox: {
    title_color: "fabd2f",
    icon_color: "fe8019",
    text_color: "ebdbb2",
    bg_color: "282828",
    border_color: "e4e2e2",
  },
  "catppuccin-mocha": {
    title_color: "cba6f7",
    icon_color: "89b4fa",
    text_color: "cdd6f4",
    bg_color: "1e1e2e",
    border_color: "585b70",
  },
  nord: {
    title_color: "81a1c1",
    icon_color: "88c0d0",
    text_color: "d8dee9",
    bg_color: "2e3440",
    border_color: "e4e2e2",
  },
  solarized: {
    title_color: "268bd2",
    icon_color: "b58900",
    text_color: "839496",
    bg_color: "002b36",
    border_color: "e4e2e2",
  },
  "github-dark": {
    title_color: "58a6ff",
    icon_color: "1f6feb",
    text_color: "c9d1d9",
    bg_color: "0d1117",
    border_color: "30363d",
  },
  rose_pine: {
    title_color: "9ccfd8",
    icon_color: "c4a7e7",
    text_color: "e0def4",
    bg_color: "191724",
    border_color: "e4e2e2",
  },
  onedark: {
    title_color: "e4bf7a",
    icon_color: "8eb573",
    text_color: "df6d74",
    bg_color: "282c34",
    border_color: "e4e2e2",
  },
  cobalt: {
    title_color: "e683d9",
    icon_color: "0480ef",
    text_color: "75eeb2",
    bg_color: "193549",
    border_color: "e4e2e2",
  },
  transparent: {
    title_color: "308be5",
    icon_color: "fc618d",
    text_color: "948ae3",
    bg_color: "00000000",
    border_color: "e4e2e2",
  },
};

export function getTheme(name?: string): Theme {
  return themes[name ?? "default"] ?? themes.default;
}
