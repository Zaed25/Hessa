/*
 * Hessa design tokens. Brand gradient #4b6dff → #1f35b0 (barada-labs/brand).
 * Text colours checked for WCAG AA on `surface` and `canvas`; `onBrand` is used on brand700 and darker.
 */
export const colors = {
  canvas: "#f4f6ff",
  surface: "#ffffff",
  cream: "#fff8ee",
  ink: "#141a33",
  muted: "#59607f",
  line: "#dde2f5",
  brand50: "#eef1ff",
  brand100: "#d9e0ff",
  brand500: "#4b6dff",
  brand600: "#3651e6",
  brand700: "#2a40c4",
  brand800: "#1f35b0",
  onBrand: "#fff8ee",
  success: "#2f7a47",
  successSoft: "#e5f3e9",
  warning: "#8a5a00",
  warningSoft: "#fff1cc",
  danger: "#b3261e",
  dangerSoft: "#fde8e6",
} as const;

/** One colour per child in shared views (schedule); all pass AA as text on surface. */
export const childColors = ["#2a40c4", "#a3420f", "#2f7a47", "#7a2fa0"] as const;

export const fonts = {
  regular: "IBMPlexSansArabic_400Regular",
  bold: "IBMPlexSansArabic_700Bold",
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { card: 20, control: 14, pill: 999 } as const;

/** Minimum touch target (WCAG / Barada rules). */
export const TAP_MIN = 44;

export const shadow = {
  card: {
    shadowColor: "#141a33",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;

export type Tone = "neutral" | "brand" | "success" | "warning" | "danger";

export const toneColors: Record<Tone, { fg: string; bg: string }> = {
  neutral: { fg: colors.muted, bg: colors.canvas },
  brand: { fg: colors.brand800, bg: colors.brand50 },
  success: { fg: colors.success, bg: colors.successSoft },
  warning: { fg: colors.warning, bg: colors.warningSoft },
  danger: { fg: colors.danger, bg: colors.dangerSoft },
};
