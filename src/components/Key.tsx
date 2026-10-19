import clsx from "clsx";
import { AppText } from "components/AppText";
import type { FC } from "react";
import { View, type ViewStyle } from "react-native";

interface IProps {
	title?: string;
	symbol?: string;
	primary?: boolean;
	style?: ViewStyle;
	brRounded?: boolean;
	className?: string;
}

export const Key: FC<IProps> = ({ title, primary = false, style, symbol }) => {
	return (
		<View className="items-center gap-2 flex-row" style={style}>
			{!!title && (
				<AppText
					className={clsx(
						"text-center font-semibold text-neutral-600 dark:text-neutral-300",
					)}
				>
					{title.trim()}
				</AppText>
			)}

			{!!symbol && (
				<View
					className={clsx(
						"w-[20px] h-[20px] items-center justify-center rounded ",
						{
							"bg-neutral-100 dark:bg-neutral-700": !primary,
							"bg-accent dark:bg-accent": primary,
						},
					)}
				>
					<AppText className="text-xs text-center">{symbol}</AppText>
				</View>
			)}
		</View>
	);
};
