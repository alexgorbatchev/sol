import "./global.css";
import "config";
import { RootContainer } from "containers";
import "intl";
import "intl/locale-data/jsonp/en";
import { LegendList } from "@legendapp/list/react-native";
import { getFontSizeVariables } from "lib/fontSizeScale";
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
	const userTheme = vars({
		"--color-accent": `${accentRgb?.r}, ${accentRgb?.g}, ${accentRgb?.b}`,
		...getFontSizeVariables(root.ui.fontSizeScale),
	});

	return (
		<StoreProvider value={root}>
			<View style={userTheme}>
				<RootContainer />
			</View>
		</StoreProvider>
	);
});
