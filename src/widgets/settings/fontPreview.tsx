import { AppText } from "components/AppText";
import { SearchResultRow } from "components/SearchResultRow";
import {
	FONT_SIZE_BASE_PX,
	FONT_SIZE_SCALE_FACTORS,
	type FontSizeScale,
	type FontSizeStep,
	getFontSizeVariables,
} from "lib/fontSizeScale";
import { observer } from "mobx-react-lite";
import { vars } from "nativewind";
import { ScrollView, View } from "react-native";
import { useStore } from "store";
import { ItemType } from "stores/ui.store";

// React Native resolves "System" to the platform system font.
const SYSTEM_FONT_FAMILY = "System";
const SAMPLE_TEXT = "The quick brown fox jumps over the lazy dog 0123456789";

const SCALES: FontSizeScale[] = ["small", "medium", "large", "xl"];

const SCALE_LABELS: Record<FontSizeScale, string> = {
	small: "Small",
	medium: "Medium",
	large: "Large",
	xl: "Extra Large",
};

interface ISampleStep {
	step: FontSizeStep;
	className: string;
}

// Full class names so Tailwind's content scanner generates every utility.
const SAMPLE_STEPS: ISampleStep[] = [
	{ step: "xxs", className: "text-xxs" },
	{ step: "xs", className: "text-xs" },
	{ step: "sm", className: "text-sm" },
	{ step: "base", className: "text-base" },
	{ step: "lg", className: "text-lg" },
	{ step: "2xl", className: "text-2xl" },
];

const MOCK_RESULT: Item = {
	id: "font_preview_mock_result",
	icon: "🔤",
	name: "Font Preview Mock Result",
	subName: "Secondary text",
	type: ItemType.CONFIGURATION,
};

interface IPreviewFamily {
	label: string;
	fontFamily: string;
}

export const FontPreview = observer(() => {
	const store = useStore();
	const appFontFamily = store.ui.fontFamily ?? SYSTEM_FONT_FAMILY;
	const families: IPreviewFamily[] = [
		{ label: "System", fontFamily: SYSTEM_FONT_FAMILY },
		{ label: "App font", fontFamily: appFontFamily },
		{
			label: "Translation widget",
			fontFamily: store.ui.translationWidgetFontFamily ?? appFontFamily,
		},
		{
			label: "Calendar widget",
			fontFamily: store.ui.calendarWidgetFontFamily ?? appFontFamily,
		},
	];

	return (
		<ScrollView
			showsVerticalScrollIndicator={false}
			automaticallyAdjustContentInsets
			className="flex-1"
			contentContainerClassName="p-5 gap-2"
		>
			{SCALES.map((scale) => (
				<View
					key={scale}
					style={vars(getFontSizeVariables(scale))}
					className="p-3 subBg gap-3 rounded-lg border border-lightBorder dark:border-darkBorder"
				>
					<AppText className="text-sm text font-medium">
						{`${SCALE_LABELS[scale]} (×${FONT_SIZE_SCALE_FACTORS[scale]})${scale === store.ui.fontSizeScale ? " · current" : ""}`}
					</AppText>
					<SearchResultRow item={MOCK_RESULT} isActive={false} />
					<SearchResultRow item={MOCK_RESULT} isActive />
					{families.map((family) => (
						<View key={family.label} className="gap-1">
							<AppText className="text-xs darker-text">
								{`${family.label} · ${family.fontFamily}`}
							</AppText>
							{SAMPLE_STEPS.map(({ step, className }) => (
								<AppText
									key={step}
									numberOfLines={1}
									fontFamilyOverride={family.fontFamily}
									className={`${className} text`}
								>
									{`${step} ${Math.round(FONT_SIZE_BASE_PX[step] * FONT_SIZE_SCALE_FACTORS[scale])}px · ${SAMPLE_TEXT}`}
								</AppText>
							))}
						</View>
					))}
				</View>
			))}
		</ScrollView>
	);
});
