import "./global.css";
import "config";
import { RootContainer } from "containers";
import "intl";
import "intl/locale-data/jsonp/en";
import { LegendList } from "@legendapp/list/react-native";
import { FONT_SIZE_BASE_PX, FONT_SIZE_SCALE_FACTORS } from "lib/fontSizeScale";
import { observer } from "mobx-react-lite";
import { accentRgb } from "mytailwind";
import { remapProps, vars } from "nativewind";
import { LogBox, View } from "react-native";
import { root, StoreProvider } from "store";

LogBox.ignoreLogs(["Sending ", "[legend-list]"]);

remapProps(LegendList, {
	className: "style",
	contentContainerClassName: "contentContainerStyle",
});

export const App = observer(() => {
	const scaleFactor = FONT_SIZE_SCALE_FACTORS[root.ui.fontSizeScale];
	const userTheme = vars({
		"--color-accent": `${accentRgb?.r}, ${accentRgb?.g}, ${accentRgb?.b}`,
		...Object.fromEntries(
			Object.entries(FONT_SIZE_BASE_PX).map(([step, basePx]) => [
				`--font-size-${step}`,
				`${Math.round(basePx * scaleFactor)}px`,
			]),
		),
	});

	return (
		<StoreProvider value={root}>
			<View style={userTheme}>
				<RootContainer />
			</View>
		</StoreProvider>
	);
});
