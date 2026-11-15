export const COLORS = [
  "#75b44b",
  "#15ada3",
  "#9fa4e8",
  "#c892d6",
  "#ee5da2",
  "#ea6f82",
  "#f88a30",
  "#ffbc40",
];

export const GREEN = COLORS[0];
export const BACKGROUND = "#001300";

export function withAlpha(hex: string, alpha: number) {
  const [red, green, blue] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}
