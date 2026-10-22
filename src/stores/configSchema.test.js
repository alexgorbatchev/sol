import { expect, test } from "bun:test";
import { validatePortableSettings } from "./configSchema";

test("keeps valid settings and drops invalid ones so Sol falls back to their defaults", () => {
	const { settings, invalidKeys } = validatePortableSettings({
		fontFamily: "Menlo",
		fontSizeScale: "huge",
		toastCornerRadius: "16",
		isToastShadowEnabled: false,
		thirdTranslationLanguage: null,
		shortcuts: { lock: "command+option+q" },
	});

	expect(settings).toEqual({
		fontFamily: "Menlo",
		isToastShadowEnabled: false,
		thirdTranslationLanguage: null,
		shortcuts: { lock: "command+option+q" },
	});
	expect(invalidKeys).toEqual(["fontSizeScale", "toastCornerRadius"]);
});

test("ignores keys Sol does not read from config.json", () => {
	const { settings, invalidKeys } = validatePortableSettings({
		fontSizes: { searchInput: 16 },
		globalShortcut: "control",
	});

	expect(settings).toEqual({ globalShortcut: "control" });
	expect(invalidKeys).toEqual([]);
});

test("rejects a negative toast corner radius", () => {
	expect(
		validatePortableSettings({ toastCornerRadius: -1 }).invalidKeys,
	).toEqual(["toastCornerRadius"]);
});
