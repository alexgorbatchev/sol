import clsx from "clsx";
import { AppText } from "components/AppText";
import { useBoolean } from "hooks";
import React, { type FC } from "react";
import {
	TouchableOpacity,
	type TouchableOpacityProps,
} from "react-native";

interface Props extends TouchableOpacityProps {
	title: string;
}

export const SolButton: FC<Props> = ({ title, ...props }) => {
	const [isHovered, hoverOn, hoverOff] = useBoolean();
	return (
		<TouchableOpacity
			// @ts-expect-error
			onMouseEnter={hoverOn}
			onMouseLeave={hoverOff}
			className={clsx(
				`rounded px-4 h-7 border-blue-400 text-white justify-center items-center border`,
				{
					"bg-blue-500": !isHovered,
					"bg-blue-600": isHovered,
				},
			)}
			{...props}
		>
			<AppText className="font-medium text-sm text-white">{title}</AppText>
		</TouchableOpacity>
	);
};
