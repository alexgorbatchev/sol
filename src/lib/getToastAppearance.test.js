import { expect, test } from "bun:test";
import { getToastAppearance } from "./getToastAppearance";

test("scales the toast font size from the 13pt base with the app font size scale", () => {
	const sizes = ["small", "medium", "large", "xl"].map(
		(fontSizeScale) =>
			getToastAppearance({
				fontFamily: null,
				fontSizeScale,
				toastCornerRadius: 16,
				isToastShadowEnabled: true,
			}).fontSize,
	);

	expect(sizes).toEqual([11, 13, 15, 17]);
});

test("uses the app font family and the toast corner radius and shadow settings", () => {
	expect(
		getToastAppearance({
			fontFamily: "JetBrains Mono",
			fontSizeScale: "medium",
			toastCornerRadius: 8,
			isToastShadowEnabled: false,
		}),
	).toEqual({
		fontFamily: "JetBrains Mono",
		fontSize: 13,
		cornerRadius: 8,
		hasShadow: false,
	});
});

test("leaves the font family unset so the toast falls back to the system font", () => {
	expect(
		getToastAppearance({
			fontFamily: null,
			fontSizeScale: "medium",
			toastCornerRadius: 16,
			isToastShadowEnabled: true,
		}).fontFamily,
	).toBeNull();
});
