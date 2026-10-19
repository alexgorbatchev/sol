import { Assets } from "assets";
import clsx from "clsx";
import { AppText } from "components/AppText";
import { Fade } from "components/Fade";
import { Key } from "components/Key";
import { useFullSize } from "hooks/useFullSize";
import { observer } from "mobx-react-lite";
import { type FC, useEffect, useState } from "react";
import { Image, View, type ViewStyle } from "react-native";
import { useStore } from "store";
import { Widget } from "stores/ui.store";

interface Props {
	style?: ViewStyle;
	className?: string;
}

const SHORTCUTS = [
	{
		label: ({ style }: { style?: any; className: string }) => (
			<AppText style={style}>
				<AppText className="font-bold text-base" style={style}>
					⌥
				</AppText>{" "}
				then{" "}
				<AppText className="font-bold" style={style}>
					Space
				</AppText>
			</AppText>
		),
	},
	{
		label: ({ style }: { style?: any; className: string }) => (
			<AppText style={style}>
				<AppText className="font-bold text-base" style={style}>
					⌃
				</AppText>{" "}
				then{" "}
				<AppText className="font-bold" style={style}>
					Space
				</AppText>
			</AppText>
		),
	},
	{
		label: ({ style }: { style?: any; className: string }) => (
			<AppText style={style}>
				<AppText className="font-bold text-base" style={style}>
					⌘
				</AppText>{" "}
				then{" "}
				<AppText className="font-bold" style={style}>
					Space
				</AppText>
			</AppText>
		),
		subLabel: () => {
			return (
				<View className="w-96 absolute bottom-[-90]">
					<AppText className="text-xs text-neutral-500 dark:text-neutral-400 mt-8 text-center">
						Unbind the Spotlight shortcut via
					</AppText>
					<AppText className="text-xs text-neutral-500 dark:text-neutral-200 mt-2 text-center">
						System Settings → Keyboard Shortcuts → Spotlight
					</AppText>
					<AppText className="text-xs text-neutral-500 dark:text-neutral-400 mt-2 text-center">
						Open this panel again with ⌘ then Space
					</AppText>
				</View>
			);
		},
	},
];

export const OnboardingWidget: FC<Props> = observer(({ style }) => {
	const store = useStore();
	useFullSize();
	const [visible, setVisible] = useState(true);
	const [onboardingStep, setOnboardingStep] = useState(store.ui.onboardingStep);

	useEffect(() => {
		if (store.ui.onboardingStep === "v1_completed") {
			setTimeout(() => {
				store.ui.focusWidget(Widget.SEARCH);
			}, 350);
		}
		if (store.ui.onboardingStep !== "v1_start") {
			setVisible(false);
		}
		setTimeout(() => {
			setVisible(true);
			setOnboardingStep(store.ui.onboardingStep);
		}, 500);
	}, [store.ui.onboardingStep, store.ui.focusWidget]);

	return (
		<View className="flex-1" style={style}>
			{onboardingStep === "v1_start" && (
				<Fade visible={visible} className="items-center flex-1" duration={250}>
					<View className="flex-1" />
					<View className="flex-row items-center">
						<Image
							source={Assets.logoMinimal}
							style={{
								height: 120,
								width: 120,
							}}
						/>
					</View>

					<AppText className="mt-6 text">Welcome to your new launcher</AppText>
					<AppText className="mt-2 darker-text">Press return to continue</AppText>

					<View className="flex-1" />
					<View className="w-full flex-row items-center justify-end subBg px-3 py-2 gap-1">
						<AppText className="text-sm">Continue</AppText>
						<Key symbol="⏎" className="mx-2" />
					</View>
				</Fade>
			)}

			{onboardingStep === "v1_shortcut" && (
				<Fade visible={visible} className="items-center flex-1" duration={250}>
					<View className="flex-1 justify-center relative">
						<AppText className="text-neutral-500 dark:text-neutral-400 mb-4 self-center">
							Pick a global shortcut
						</AppText>

						{SHORTCUTS.map((item, index) => {
							const Label = item.label;
							const SubLabel = item.subLabel;
							const selected = store.ui.selectedIndex === index;

							return (
								<View key={`${index}-button`} className="items-center">
									<View
										className={clsx("flex-row items-center px-3 py-2 rounded", {
											"bg-accent-strong": selected,
										})}
									>
										<Label
											className={clsx({
												"text-white": store.ui.selectedIndex === index,
											})}
										/>
									</View>
									{!!SubLabel && store.ui.selectedIndex === index && (
										<SubLabel />
									)}
								</View>
							);
						})}
					</View>

					<View className="w-full flex-row items-center justify-end subBg px-3 py-2 gap-1">
						<AppText className="text-sm darker-text">Open System Settings</AppText>
						<Key symbol="⇧" className="mx-2" />
						<Key symbol="⏎" className="mx-2" />
						<View className="mx-2" />
						<AppText className="text-sm darker-text">Select</AppText>
						<Key symbol="⏎" className="mx-2" />
					</View>
				</Fade>
			)}

			{onboardingStep === "v1_quick_actions" && (
				<Fade visible={visible} className="items-center flex-1" duration={250}>
					<View className="flex-1" />
					<View className="flex-1 justify-center items-center">
						<AppText className="darker-text">
							Here are some shortcuts to get you started
						</AppText>

						<View className="flex-row gap-2 mt-10 items-center">
							<AppText className="flex-1 text-right text">Clipboard Manager</AppText>
							<View className="flex-1 flex-row items-center gap-1">
								<Key symbol="⌘" className="ml-2" />
								<Key symbol="⇧" className="ml-1" />
								<Key symbol="V" className="ml-1" />
							</View>
						</View>

						<View className="flex-row gap-2 mt-4 items-center">
							<AppText className="flex-1 text-right text">Emoji Picker</AppText>
							<View className="flex-1 flex-row items-center gap-1">
								<Key symbol="⌘" className="ml-2" />
								<Key symbol="⌃" className="ml-1" />
								<Key symbol="␣" className="ml-1" />
							</View>
						</View>

						<View className="flex-row gap-2 mt-4 items-center">
							<AppText className="flex-1 text-right text">Note Scratchpad</AppText>
							<View className="flex-1 flex-row items-center gap-1">
								<Key symbol="⌘" className="ml-2" />
								<Key symbol="⇧" className="ml-1" />
								<Key symbol="␣" className="ml-1" />
							</View>
						</View>

						<View className="flex-row gap-2 mt-4 items-center">
							<AppText className="flex-1 text-right text">
								Fullscreen front-most window
							</AppText>
							<View className="flex-1 flex-row items-center gap-1">
								<Key symbol="^" className="ml-2" />
								<Key symbol="⌥" className="ml-1" />
								<Key symbol="⏎" className="ml-1" />
							</View>
						</View>

						<View className="flex-row gap-2 mt-4 items-center">
							<AppText className="flex-1 text-right text">
								Resize front-most window to the right
							</AppText>
							<View className="flex-1 flex-row items-center gap-1">
								<Key symbol="^" className="ml-2" />
								<Key symbol="⌥" className="ml-1" />
								<Key symbol="→" className="ml-1" />
							</View>
						</View>

						<View className="flex-row gap-2 mt-4 items-center">
							<AppText className="flex-1 text-right text">
								Resize front-most window to the left
							</AppText>
							<View className="flex-1 flex-row items-center gap-1">
								<Key symbol="^" className="ml-2" />
								<Key symbol="⌥" className="ml-1" />
								<Key symbol="←" className="ml-1" />
							</View>
						</View>
					</View>
					<View className="flex-1" />

					<View className="w-full flex-row items-center justify-end subBg px-3 py-2 gap-1">
						<AppText className="text-sm">Continue</AppText>
						<Key symbol="⏎" className="mx-2" />
					</View>
				</Fade>
			)}
		</View>
	);
});
