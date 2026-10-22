import { AppText } from "components/AppText";
import { Dropdown } from "components/Dropdown";
import { MySwitch } from "components/MySwitch";
import { solNative } from "lib/SolNative";
import { observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useStore } from "store";

const USE_SYSTEM_DEFAULT = "__system_default__";
const USE_APP_FONT = "__use_app_font__";
const TOAST_CORNER_RADIUS_OPTIONS = [0, 4, 8, 12, 16, 20, 24];

export const Appearance = observer(() => {
	const store = useStore();
	const [systemFonts, setSystemFonts] = useState<string[]>([]);

	useEffect(() => {
		solNative.getSystemFontFamilies().then(setSystemFonts);
	}, []);

	const globalFontOptions = [
		{ label: "System Default", value: USE_SYSTEM_DEFAULT },
		...systemFonts.map((font) => ({ label: font, value: font })),
	];

	const widgetFontOptions = [
		{ label: "Use App Font", value: USE_APP_FONT },
		...systemFonts.map((font) => ({ label: font, value: font })),
	];

	return (
		<ScrollView
			showsVerticalScrollIndicator={false}
			automaticallyAdjustContentInsets
			className="flex-1"
			contentContainerClassName="p-5 gap-2"
		>
			<View className="z-30 p-3 subBg gap-3 rounded-lg border border-lightBorder dark:border-darkBorder">
				<View className="flex-row items-center z-30">
					<AppText className="flex-1 text-sm">Font</AppText>
					<Dropdown
						className="w-64"
						value={store.ui.fontFamily ?? USE_SYSTEM_DEFAULT}
						onValueChange={(v) => {
							store.ui.setFontFamily(v === USE_SYSTEM_DEFAULT ? null : (v as string));
						}}
						options={globalFontOptions}
					/>
				</View>
				<View className="border-t border-lightBorder dark:border-darkBorder" />
				<View className="flex-row items-center z-20">
					<AppText className="flex-1 text-sm">Font Size</AppText>
					<Dropdown
						className="w-64"
						value={store.ui.fontSizeScale}
						onValueChange={(v) => {
							store.ui.setFontSizeScale(v as any);
						}}
						options={[
							{ label: "Small", value: "small" as const },
							{ label: "Medium", value: "medium" as const },
							{ label: "Large", value: "large" as const },
							{ label: "Extra Large", value: "xl" as const },
						]}
					/>
				</View>
			</View>

			<View className="z-20 p-3 subBg gap-3 rounded-lg border border-lightBorder dark:border-darkBorder">
				<AppText className="text-sm text">Toasts</AppText>
				<View className="flex-row items-center z-20">
					<AppText className="flex-1 text-sm">Corner Radius</AppText>
					<Dropdown
						className="w-64"
						value={store.ui.toastCornerRadius}
						onValueChange={(v) => {
							if (typeof v === "number") {
								store.ui.setToastCornerRadius(v);
							}
						}}
						options={TOAST_CORNER_RADIUS_OPTIONS.map((radius) => ({
							label: radius === 0 ? "Square" : `${radius}pt`,
							value: radius,
						}))}
					/>
				</View>
				<View className="border-t border-lightBorder dark:border-darkBorder" />
				<View className="flex-row items-center">
					<AppText className="flex-1 text-sm">Shadow</AppText>
					<MySwitch
						value={store.ui.isToastShadowEnabled}
						onValueChange={store.ui.setIsToastShadowEnabled}
					/>
				</View>
			</View>

			<View className="z-10 p-3 subBg gap-3 rounded-lg border border-lightBorder dark:border-darkBorder">
				<AppText className="text-sm text">Per-Widget Overrides</AppText>
				<View className="flex-row items-center z-20">
					<AppText className="flex-1 text-sm">Translation Widget Font</AppText>
					<Dropdown
						className="w-64"
						value={store.ui.translationWidgetFontFamily ?? USE_APP_FONT}
						onValueChange={(v) => {
							store.ui.setTranslationWidgetFontFamily(
								v === USE_APP_FONT ? null : (v as string),
							);
						}}
						options={widgetFontOptions}
					/>
				</View>
				<View className="border-t border-lightBorder dark:border-darkBorder" />
				<View className="flex-row items-center z-10">
					<AppText className="flex-1 text-sm">Calendar Widget Font</AppText>
					<Dropdown
						className="w-64"
						value={store.ui.calendarWidgetFontFamily ?? USE_APP_FONT}
						onValueChange={(v) => {
							store.ui.setCalendarWidgetFontFamily(
								v === USE_APP_FONT ? null : (v as string),
							);
						}}
						options={widgetFontOptions}
					/>
				</View>
			</View>
		</ScrollView>
	);
});
