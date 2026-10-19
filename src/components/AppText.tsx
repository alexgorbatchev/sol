import { observer } from "mobx-react-lite";
import { Text, type TextProps } from "react-native";
import { useStore } from "store";

export interface AppTextProps extends TextProps {
	/** Widget-specific override value from the store (e.g. store.ui.translationWidgetFontFamily).
	 *  Omit entirely for ordinary text — it always follows the global font.
	 *  Pass the store value directly: a specific family pins to it; null falls back to global. */
	fontFamilyOverride?: string | null;
}

export const AppText = observer(
	({ fontFamilyOverride, style, ...rest }: AppTextProps) => {
		const store = useStore();
		const resolved =
			fontFamilyOverride !== undefined
				? (fontFamilyOverride ?? store.ui.fontFamily)
				: store.ui.fontFamily;
		const override = resolved ? { fontFamily: resolved } : null;
		return <Text {...rest} style={override ? [style, override] : style} />;
	},
);
