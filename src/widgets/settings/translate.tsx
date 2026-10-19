import { AppText } from "components/AppText";
import { Dropdown } from "components/Dropdown";
import { languages } from "lib/languages";
import { observer } from "mobx-react-lite";
import { View } from "react-native";
import { useStore } from "store";

export const Translate = observer(() => {
	const store = useStore();

	return (
		<View className="flex-1 py-5 px-5">
			<View className="p-3 subBg rounded-lg border border-lightBorder dark:border-darkBorder gap-1">
				<AppText className="text-xxs text">
					Select up to 3 languages for translation
				</AppText>
				<View className="flex-row items-center py-2 z-20">
					<AppText className="flex-1">First language</AppText>

					<Dropdown
						className="w-40"
						value={store.ui.firstTranslationLanguage}
						onValueChange={(v) =>
							store.ui.setFirstTranslationLanguage(v as string)
						}
						options={Object.values(languages).map((v) => ({
							label: v.name,
							value: v.code,
						}))}
					/>
				</View>
				<View className="flex-row items-center py-2 z-10">
					<AppText className="flex-1">Second language</AppText>

					<Dropdown
						className="w-40"
						value={store.ui.secondTranslationLanguage}
						onValueChange={(v) =>
							store.ui.setSecondTranslationLanguage(v as string)
						}
						options={Object.values(languages).map((v, index) => ({
							label: v.name,
							value: v.code,
						}))}
					/>
				</View>
				<View className="flex-row items-center py-2">
					<AppText className="flex-1">Third language</AppText>

					<Dropdown
						className="w-40"
						value={store.ui.thirdTranslationLanguage ?? ""}
						onValueChange={(v) =>
							store.ui.setThirdTranslationLanguage(v as string)
						}
						options={Object.values(languages).map((v) => ({
							label: v.name,
							value: v.code,
						}))}
					/>
				</View>
			</View>
		</View>
	);
});
