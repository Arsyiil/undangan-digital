import type { BodyFontKey, HeadingFontKey, LetterCase, ThemeConfig } from "./wedding.config";

/** Peta kunci font tema → variabel CSS dari next/font (lihat src/lib/fonts.ts). */
const HEADING_FONTS: Record<HeadingFontKey, string> = {
  cormorantGaramond: "var(--font-cormorant-garamond)",
};

const BODY_FONTS: Record<BodyFontKey, string> = {
  lora: "var(--font-lora)",
};

const CASE_CSS: Record<LetterCase, string> = {
  normal: "none",
  upper: "uppercase",
  lower: "lowercase",
};

export const caseToCss = (c: LetterCase) => CASE_CSS[c] ?? "none";

function luminance(hex: string) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return 0.5;
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** Warna teks yang terbaca di atas Background Tertiary (seksi gelap/kontras). */
export function textOnTertiary(theme: ThemeConfig) {
  const bg = luminance(theme.bgTertiary);
  const a = theme.bgPrimary;
  const b = theme.textPrimary;
  const la = luminance(a);
  const lb = luminance(b);
  const contrast = (l1: number, l2: number) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return contrast(bg, la) >= contrast(bg, lb) ? a : b;
}

/** Ubah ThemeConfig menjadi CSS custom properties. */
export function themeToCssVars(theme: ThemeConfig): Record<string, string> {
  const heading = HEADING_FONTS[theme.headingFont] ?? HEADING_FONTS.cormorantGaramond;
  const body = BODY_FONTS[theme.bodyFont] ?? BODY_FONTS.lora;
  return {
    "--bg-primary": theme.bgPrimary,
    "--bg-secondary": theme.bgSecondary,
    "--bg-tertiary": theme.bgTertiary,
    "--text-primary": theme.textPrimary,
    "--text-secondary": theme.textSecondary,
    "--text-tertiary": theme.textTertiary,
    "--text-on-tertiary": textOnTertiary(theme),
    "--btn-primary-bg": theme.btnPrimaryBg,
    "--btn-primary-text": theme.btnPrimaryText,
    "--btn-secondary-bg": theme.btnSecondaryBg,
    "--btn-secondary-text": theme.btnSecondaryText,
    "--font-heading": heading,
    "--font-body": body,
    "--heading-scale": String(theme.headingScale),
    "--body-scale": String(theme.bodyScale),
    "--case-cover": caseToCss(theme.coverTitleCase),
    "--case-groom": caseToCss(theme.groomNameCase),
    "--case-bride": caseToCss(theme.brideNameCase),
  };
}
