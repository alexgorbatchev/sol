// Kept free of React Native imports so tooling scripts can read Sol's settings keys.
export const PORTABLE_KEYS = [
	"firstTranslationLanguage",
	"secondTranslationLanguage",
	"thirdTranslationLanguage",
	"globalShortcut",
	"showWindowOn",
	"calendarEnabled",
	"showAllDayEvents",
	"launchAtLogin",
	"mediaKeyForwardingEnabled",
	"showUpcomingEvent",
	"scratchPadColor",
	"searchFolders",
	"searchEngine",
	"customSearchUrl",
	"shortcuts",
	"showInAppBrowserBookMarks",
	"hasDismissedGettingStarted",
	"hyperKeyEnabled",
	"customItems",
	"disabledItemIds",
	"fontFamily",
	"fontSizeScale",
	"translationWidgetFontFamily",
	"calendarWidgetFontFamily",
	"toastCornerRadius",
	"isToastShadowEnabled",
] as const;

export const RUNTIME_CONFIG_KEYS = [
	"frequencies",
	"selectionTimestamps",
	"history",
	"note",
	"onboardingStep",
	// Cached application list so search works before the first scan finishes
	"apps",
] as const;

export const UI_PERSISTED_KEYS = [
	...RUNTIME_CONFIG_KEYS,
	...PORTABLE_KEYS,
] as const;

export type PortableKey = (typeof PORTABLE_KEYS)[number];
export type RuntimeConfigKey = (typeof RUNTIME_CONFIG_KEYS)[number];
export type UIPersistedKey = (typeof UI_PERSISTED_KEYS)[number];
