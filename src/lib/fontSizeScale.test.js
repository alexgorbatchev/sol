import { expect, test } from "bun:test";
import { getFontSizeVariables } from "./fontSizeScale";

test("defines a rounded px CSS variable for every font size step at the given scale", () => {
	const variables = getFontSizeVariables("large");

	expect(variables["--font-size-sm"]).toBe("15px");
	expect(variables["--font-size-base"]).toBe("18px");
	expect(variables["--font-size-8xl"]).toBe("147px");
	expect(Object.keys(variables)).toHaveLength(14);
});

test("keeps the base sizes at the medium scale", () => {
	expect(getFontSizeVariables("medium")["--font-size-sm"]).toBe("13px");
});
