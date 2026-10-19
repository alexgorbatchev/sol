import clsx from "clsx";
import { AppText } from "components/AppText";
import { MainInput } from "components/MainInput";
import { useFullSize } from "hooks/useFullSize";
import { solNative } from "lib/SolNative";
import { languages } from "lib/languages";
import { observer } from "mobx-react-lite";
import { type FC, useEffect } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import { useStore } from "store";

interface Props {
	style?: StyleProp<ViewStyle>;
	className?: string;
}

export const TranslationWidget: FC<Props> = observer(({ style }) => {
	const store = useStore();

	useEffect(() => {
		solNative.turnOnHorizontalArrowsListeners();

		return () => {
			solNative.turnOffHorizontalArrowsListeners();
		};
	}, []);

	const index = store.ui.selectedIndex;

	return (
		<View className="flex-1" style={style}>
			<View className="flex-row px-3">
				<MainInput placeholder="Translate..." showBackButton />
			</View>

			{!store.ui.translationResults.length && (
				<View className="flex-1 p-3 items-center justify-center">
					<AppText className="text-xs darker-text">Translating...</AppText>
				</View>
			)}

			{!!store.ui.translationResults.length && (
				<View className="flex-1">
					<View
						className={clsx(
							"flex-1 p-3 m-2 flex-row items rounded overflow-hidden",
							{
								highlight: index === 0,
							},
						)}
					>
						<AppText
							className="flex-1 text"
							fontFamilyOverride={store.ui.translationWidgetFontFamily}
						>
							{store.ui.translationResults[0]}
						</AppText>
						<AppText className="absolute bottom-2 right-2 opacity-50">
							{store.ui.firstTranslationLanguage}
						</AppText>
					</View>

					<View
						className={clsx(
							"flex-1 p-3 m-2 flex-row items rounded overflow-hidden",
							{
								highlight: index === 1,
							},
						)}
					>
						<AppText
							className="flex-1 text"
							fontFamilyOverride={store.ui.translationWidgetFontFamily}
						>
							{store.ui.translationResults[1]}
						</AppText>
						<AppText className="absolute bottom-2 right-2 opacity-50">
							{store.ui.secondTranslationLanguage}
						</AppText>
					</View>

					{!!store.ui.thirdTranslationLanguage && (
						<View
							className={clsx(
								"flex-1 p-3 m-2 flex-row items rounded overflow-hidden",
								{
									highlight: index === 2,
								},
							)}
						>
							<AppText
								className="flex-1 text "
								fontFamilyOverride={store.ui.translationWidgetFontFamily}
							>
								{store.ui.translationResults[2]}
							</AppText>
							<AppText className="absolute bottom-2 right-2 opacity-50">
								{store.ui.thirdTranslationLanguage}
							</AppText>
						</View>
					)}
				</View>
			)}
		</View>
	);
});
