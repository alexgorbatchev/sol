import {
	FONT_SIZE_BASE_PX,
	FONT_SIZE_SCALE_FACTORS,
	type FontSizeScale,
} from "./fontSizeScale";

export interface IToastAppearanceSettings {
	fontFamily: string | null;
	fontSizeScale: FontSizeScale;
	toastCornerRadius: number;
	isToastShadowEnabled: boolean;
}

export interface IToastAppearance {
	fontFamily: string | null;
	fontSize: number;
	cornerRadius: number;
	hasShadow: boolean;
}

// Toast text matches the app's `text-sm` step (13pt, the macOS system font size).
export function getToastAppearance(
	settings: IToastAppearanceSettings,
): IToastAppearance {
	return {
		fontFamily: settings.fontFamily,
		fontSize: Math.round(
			FONT_SIZE_BASE_PX.sm * FONT_SIZE_SCALE_FACTORS[settings.fontSizeScale],
		),
		cornerRadius: settings.toastCornerRadius,
		hasShadow: settings.isToastShadowEnabled,
	};
}
