#!/usr/bin/env bun
// Merges the repo-local sol.local.json into ~/.config/sol/config.json.
// Run only while Sol is not running: Sol rewrites config.json from memory
// whenever a persisted setting changes, which would discard these values.
import { z } from "zod";
import { PORTABLE_SETTINGS_SCHEMA } from "../src/stores/configSchema";

const LOCAL_SETTINGS_FILE_NAME = "sol.local.json";
const LOCAL_SETTINGS_SCHEMA = PORTABLE_SETTINGS_SCHEMA.partial().strict();

export function mergeLocalSettings(config, localSettings) {
	const result = LOCAL_SETTINGS_SCHEMA.safeParse(localSettings);
	if (!result.success) {
		throw new Error(
			`Invalid ${LOCAL_SETTINGS_FILE_NAME}:\n${z.prettifyError(result.error)}`,
		);
	}

	return { ...config, ...result.data };
}

if (import.meta.main) {
	const localSettingsFile = Bun.file(
		`${import.meta.dir}/../${LOCAL_SETTINGS_FILE_NAME}`,
	);
	if (!(await localSettingsFile.exists())) {
		console.log(`No ${LOCAL_SETTINGS_FILE_NAME}, leaving config.json unchanged`);
		process.exit(0);
	}

	const configFile = Bun.file(`${Bun.env.HOME}/.config/sol/config.json`);
	const config = (await configFile.exists()) ? await configFile.json() : {};
	const localSettings = await localSettingsFile.json();

	await Bun.write(
		configFile,
		JSON.stringify(mergeLocalSettings(config, localSettings), null, 2),
	);
	console.log(
		`Applied ${Object.keys(localSettings).join(", ")} to ${configFile.name}`,
	);
}
