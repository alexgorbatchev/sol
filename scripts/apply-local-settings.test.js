import { expect, test } from "bun:test";
import { mergeLocalSettings } from "./apply-local-settings";

test("overrides config.json values with the local settings and keeps every other key", () => {
	const merged = mergeLocalSettings(
		{ fontFamily: "Menlo", toastCornerRadius: 16, unrelated: { kept: true } },
		{ toastCornerRadius: 4, isToastShadowEnabled: false },
	);

	expect(merged).toEqual({
		fontFamily: "Menlo",
		toastCornerRadius: 4,
		isToastShadowEnabled: false,
		unrelated: { kept: true },
	});
});

test("rejects keys that Sol does not read from config.json", () => {
	expect(() =>
		mergeLocalSettings({}, { toastCornerRadus: 4, frequencies: {} }),
	).toThrow(/^Invalid sol\.local\.json:\n.*"toastCornerRadus", "frequencies"/s);
});

test("rejects values of the wrong type", () => {
	expect(() =>
		mergeLocalSettings({}, { fontSizeScale: "huge", toastCornerRadius: "4" }),
	).toThrow(/^Invalid sol\.local\.json:\n.*fontSizeScale.*toastCornerRadius/s);
});
