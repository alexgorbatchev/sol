// Base px values mirrored from `tailwind.config.js`'s `theme.fontSize` scale.
// Keep these two files in sync: this map drives the `--font-size-*` CSS
// variable defaults computed in `app.tsx`.
export const FONT_SIZE_BASE_PX = {
	xxxs: 8,
	xxs: 11,
	xs: 12,
	sm: 13,
	base: 16,
	lg: 18,
	xl: 19,
	"2xl": 20,
	"3xl": 22,
	"4xl": 26,
	"5xl": 42,
	"6xl": 52,
	"7xl": 62,
	"8xl": 128,
} as const;

export type FontSizeStep = keyof typeof FONT_SIZE_BASE_PX;

export const FONT_SIZE_SCALE_FACTORS = {
	small: 0.85,
	medium: 1,
	large: 1.15,
	xl: 1.3,
} as const;

export type FontSizeScale = keyof typeof FONT_SIZE_SCALE_FACTORS;
