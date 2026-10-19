import { LegendList, type LegendListRef } from "@legendapp/list/react-native";
import clsx from "clsx";
import { AppText } from "components/AppText";
import { FileIcon } from "components/FileIcon";
import { Key } from "components/Key";
import { LoadingBar } from "components/LoadingBar";
import { MainInput } from "components/MainInput";
import { observer } from "mobx-react-lite";
import { type FC, useEffect, useRef } from "react";
import {
	Image,
	ScrollView,
	StyleSheet,
	TouchableOpacity,
	View,
	type ViewStyle,
} from "react-native";
import { useStore } from "store";
import type { PasteItem } from "stores/clipboard.store";

interface Props {
	style?: ViewStyle;
	className?: string;
}

const MAX_PREVIEW_LENGTH = 5000;

function truncateText(text: string | undefined | null): string {
	if (!text) return "";
	if (text.length <= MAX_PREVIEW_LENGTH) return text;
	return `${text.slice(0, MAX_PREVIEW_LENGTH)}\n\n... (${text.length.toLocaleString()} chars total)`;
}

function isImageUrl(url: string | null | undefined) {
	if (!url) {
		return false;
	}
	const lowercaseUrl = url.toLowerCase();
	return (
		lowercaseUrl.includes(".png") ||
		lowercaseUrl.includes(".jpg") ||
		lowercaseUrl.includes(".jpeg") ||
		lowercaseUrl.includes(".tif") ||
		lowercaseUrl.includes(".tiff")
	);
}

function toFileUri(path: string) {
	return encodeURI(`file://${path}`);
}

const RenderItem = observer(
	({ item, index }: { item: PasteItem; index: number }) => {
		const store = useStore();
		const selectedIndex = store.ui.selectedIndex;
		const isActive = index === selectedIndex;
		return (
			<TouchableOpacity
				onPress={() => {
					store.ui.setSelectedIndex(index);
					store.keystroke.simulateEnter();
				}}
				className={clsx("items-center flex-row rounded gap-2 p-2", {
					"bg-accent": isActive,
					"opacity-80": !isActive,
				})}
			>
				{isImageUrl(item.url) ? (
					<Image
						source={{ uri: toFileUri(item.url as string) }}
						className="h-6 w-6 rounded"
						resizeMode="cover"
					/>
				) : (
					<FileIcon
						url={decodeURIComponent(
							item.bundle?.replace("file://", "") ??
								item.url?.replace("file://", "") ??
								"",
						)}
						className="h-6 w-6"
					/>
				)}

				<AppText
					className={clsx("text-xs text flex-1", {
						"text-white": isActive,
					})}
					numberOfLines={1}
				>
					{item.text.trim()}
				</AppText>
			</TouchableOpacity>
		);
	},
);

export const ClipboardWidget: FC<Props> = observer(() => {
	const store = useStore();
	const data = store.clipboard.clipboardItems;
	const selectedIndex = store.ui.selectedIndex;
	const listRef = useRef<LegendListRef | null>(null);

	useEffect(() => {
		if (data.length > 0 && selectedIndex < data.length) {
			listRef.current?.scrollToIndex({
				index: store.ui.selectedIndex,
				viewOffset: 80,
			});
		}
	}, [selectedIndex, data.length, store.ui.selectedIndex]);

	return (
		<View className="flex-1">
			<View className="flex-row px-3">
				<MainInput placeholder="Search Pasteboard..." showBackButton />
			</View>
			<LoadingBar />
			<View className="flex-1 flex-row">
				<View className="w-64 h-full">
					<LegendList
						key={`${data.length}`}
						data={data}
						className="flex-1"
						contentContainerStyle={STYLES.contentContainer}
						ref={listRef}
						recycleItems
						ListEmptyComponent={
							<View className="flex-1 justify-center items-center">
								<AppText className="darker-text">[ ]</AppText>
							</View>
						}
						renderItem={RenderItem}
					/>
				</View>
				<View className="flex-1 px-3 py-2">
					{!!data[selectedIndex] && (
						<ScrollView
							className="dark:bg-black/20 bg-white rounded-lg flex-1"
							contentContainerStyle={{ padding: 12 }}
						>
							{!data[selectedIndex].url && (
								<AppText className="text-xs">
									{truncateText(data[selectedIndex]?.text)}
								</AppText>
							)}

							{!!data[selectedIndex].url &&
								isImageUrl(data[selectedIndex].url) && (
									<View className="flex-1 items-center justify-center">
										<Image
											source={{
												uri: toFileUri(data[selectedIndex].url as string),
											}}
											style={{ width: "100%", height: 360 }}
											resizeMode="contain"
										/>
									</View>
								)}

							{!!data[selectedIndex].url &&
								!isImageUrl(data[selectedIndex].url) && (
									<View className="flex-1 w-full items-center justify-center">
										<FileIcon
											url={`file://${data[selectedIndex].url}`}
											className="h-20 w-20"
										/>
										<AppText className="font-mono">
											{data[selectedIndex].text}
										</AppText>
									</View>
								)}
						</ScrollView>
					)}
				</View>
			</View>
			{/* Shortcut bar at the bottom */}
			<View className="py-2 px-4 flex-row items-center justify-end gap-1 subBg border-t border-color">
				<AppText className="text-xs darker-text mr-1">Delete Item</AppText>
				<Key symbol={"⇧"} />
				<Key symbol={"⌫"} />
				<View className="mx-2" />
				<AppText className={"text-xs mr-1"}>Paste</AppText>
				<Key symbol={"⏎"} primary />
			</View>
		</View>
	);
});

const STYLES = StyleSheet.create({
	contentContainer: {
		flexGrow: 1,
		paddingVertical: 6,
		paddingLeft: 8,
	},
});
