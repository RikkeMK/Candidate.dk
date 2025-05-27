export interface ColorTheme {
  name: string;
  value: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    muted: string;
    border: string;
    hover: string;
  };
}

export const colorThemes: ColorTheme[] = [
  {
    name: "Default Blue",
    value: "default-blue",
    colors: {
      primary: "#ffffff",
      secondary: "#f8fafc",
      accent: "#242887",
      text: "#1e293b",
      muted: "#64748b",
      border: "#e2e8f0",
      hover: "#f1f5f9",
    },
  },
  {
    name: "Midnight Ocean",
    value: "midnight-ocean",
    colors: {
      primary: "#1e293b",
      secondary: "#0f172a",
      accent: "#0ea5e9",
      text: "#f8fafc",
      muted: "#64748b",
      border: "#334155",
      hover: "#475569",
    },
  },
  {
    name: "Tokyo Night",
    value: "tokyo-night",
    colors: {
      primary: "#1a1b26",
      secondary: "#24283b",
      accent: "#7aa2f7",
      text: "#c0caf5",
      muted: "#565f89",
      border: "#414868",
      hover: "#3b4261",
    },
  },
  {
    name: "Nord",
    value: "nord",
    colors: {
      primary: "#2e3440",
      secondary: "#3b4252",
      accent: "#88c0d0",
      text: "#eceff4",
      muted: "#616e88",
      border: "#4c566a",
      hover: "#434c5e",
    },
  },
  {
    name: "GitHub Light",
    value: "github-light",
    colors: {
      primary: "#ffffff",
      secondary: "#f6f8fa",
      accent: "#0969da",
      text: "#24292f",
      muted: "#656d76",
      border: "#d0d7de",
      hover: "#f3f4f6",
    },
  },
  {
    name: "Solarized Light",
    value: "solarized-light",
    colors: {
      primary: "#fdf6e3",
      secondary: "#eee8d5",
      accent: "#268bd2",
      text: "#657b83",
      muted: "#93a1a1",
      border: "#93a1a1",
      hover: "#e8dcc0",
    },
  },
  {
    name: "Monokai Pro",
    value: "monokai-pro",
    colors: {
      primary: "#2d2a2e",
      secondary: "#221f22",
      accent: "#ff6188",
      text: "#fcfcfa",
      muted: "#727072",
      border: "#5b595c",
      hover: "#403e41",
    },
  },
  {
    name: "Forest Green",
    value: "forest-green",
    colors: {
      primary: "#1e3a1e",
      secondary: "#152d15",
      accent: "#4ade80",
      text: "#f0fdf4",
      muted: "#86efac",
      border: "#16a34a",
      hover: "#2d5a2d",
    },
  },
];

export const getTheme = (themeValue: string): ColorTheme => {
  return (
    colorThemes.find((theme) => theme.value === themeValue) || colorThemes[0]
  );
};
