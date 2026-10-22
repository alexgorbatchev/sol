// Kept free of React Native imports so tooling scripts can validate settings too.

import { z } from "zod";
import { FONT_SIZE_SCALES } from "../lib/fontSizeScale";
import type { PortableKey } from "./configKeys";

export enum ScratchPadColor {
	SYSTEM = "SYSTEM",
	BLUE = "BLUE",
	ORANGE = "ORANGE",
}

// One schema per setting Sol persists in config.json (PORTABLE_KEYS).
export const PORTABLE_SETTINGS_SCHEMA = z.object({
	firstTranslationLanguage: z.string(),
	secondTranslationLanguage: z.string(),
	thirdTranslationLanguage: z.string().nullable(),
	globalShortcut: z.enum(["command", "option", "control"]),
	showWindowOn: z.enum(["screenWithFrontmost", "screenWithCursor"]),
	calendarEnabled: z.boolean(),
	showAllDayEvents: z.boolean(),
	launchAtLogin: z.boolean(),
	mediaKeyForwardingEnabled: z.boolean(),
	showUpcomingEvent: z.boolean(),
	scratchPadColor: z.enum(ScratchPadColor),
	searchFolders: z.array(z.string()),
	searchEngine: z.enum([
		"google",
		"bing",
		"duckduckgo",
		"perplexity",
		"custom",
	]),
	customSearchUrl: z.string(),
	shortcuts: z.record(z.string(), z.string()),
	showInAppBrowserBookMarks: z.boolean(),
	hasDismissedGettingStarted: z.boolean(),
	hyperKeyEnabled: z.boolean(),
	// Legacy custom items may lack an id (migrateCustomItems assigns one) and carry extra fields.
	customItems: z.array(
		z.looseObject({
			id: z.string().optional(),
			name: z.string(),
			type: z.string(),
		}),
	),
	disabledItemIds: z.array(z.string()),
	fontFamily: z.string().nullable(),
	fontSizeScale: z.enum(FONT_SIZE_SCALES),
	translationWidgetFontFamily: z.string().nullable(),
	calendarWidgetFontFamily: z.string().nullable(),
	toastCornerRadius: z.number().min(0),
	isToastShadowEnabled: z.boolean(),
} satisfies Record<PortableKey, z.ZodType>);

export type PortableSettings = z.infer<typeof PORTABLE_SETTINGS_SCHEMA>;

export interface IPortableSettingsValidation {
	settings: Partial<PortableSettings>;
	invalidKeys: PortableKey[];
	messages: string[];
}

const PARTIAL_PORTABLE_SETTINGS_SCHEMA = PORTABLE_SETTINGS_SCHEMA.partial();

function isPortableKey(key: PropertyKey | undefined): key is PortableKey {
	return (
		typeof key === "string" &&
		Object.hasOwn(PORTABLE_SETTINGS_SCHEMA.shape, key)
	);
}

// Drops only the invalid settings so one bad value does not discard the rest.
// Keys Sol does not own are stripped from the result; config.json keeps them.
export function validatePortableSettings(
	config: Record<string, unknown>,
): IPortableSettingsValidation {
	const result = PARTIAL_PORTABLE_SETTINGS_SCHEMA.safeParse(config);
	if (result.success) {
		return { settings: result.data, invalidKeys: [], messages: [] };
	}

	const invalidKeys = [
		...new Set(
			result.error.issues.map((issue) => issue.path[0]).filter(isPortableKey),
		),
	];
	const validConfig = Object.fromEntries(
		Object.entries(config).filter(
			([key]) => !isPortableKey(key) || !invalidKeys.includes(key),
		),
	);

	return {
		settings: PARTIAL_PORTABLE_SETTINGS_SCHEMA.parse(validConfig),
		invalidKeys,
		messages: [z.prettifyError(result.error)],
	};
}
