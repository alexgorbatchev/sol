import { LegendList, type LegendListRef } from "@legendapp/list/react-native";
import { Icons } from "assets";
import clsx from "clsx";
import { AppText } from "components/AppText";
import Favicon from "components/Favicon";
import { FileIcon } from "components/FileIcon";
import { Key } from "components/Key";
import { LoadingBar } from "components/LoadingBar";
import { MainInput } from "components/MainInput";
import { renderToKeys } from "lib/shortcuts";
import { observer } from "mobx-react-lite";
import { type FC, useEffect, useRef } from "react";
import {
	Image,
	Platform,
	StyleSheet,
	TouchableOpacity,
	View,
} from "react-native";
import { useStore } from "store";
import { ItemType, Widget } from "stores/ui.store";
import type { TemporaryResult } from "stores/ui.store.helpers";

function TemporaryResultView({
	result,
	isActive,
}: {
	result: TemporaryResult;
	isActive: boolean;
}) {
	if (result.kind === "comparison") {
		return (
			<View className="flex-1 px-4">
				<View className="flex-row items-center justify-between gap-4">
					<View className="flex-1">
						<AppText
							className={clsx("text-xs uppercase darker-text", {
								"text-white dark:text-neutral-100": isActive,
							})}
						>
							{result.left.label}
						</AppText>
						<AppText className="text-2xl font-semibold">{result.left.value}</AppText>
					</View>
					<AppText className="text-lg darker-text">→</AppText>
					<View className="flex-1 items-end">
						<AppText
							className={clsx("text-xs uppercase darker-text", {
								"text-white dark:text-neutral-100": isActive,
							})}
						>
							{result.right.label}
						</AppText>
						<AppText className="text-2xl font-semibold">{result.right.value}</AppText>
					</View>
				</View>
				{!!result.footer && (
					<AppText className="mt-2 text-xs darker-text">{result.footer}</AppText>
				)}
			</View>
		);
	}

	if (result.kind === "flight") {
		return (
			<View className="flex-1 px-4">
				<AppText className="text-xl font-semibold">{result.flight}</AppText>
				<View className="mt-1 flex-row flex-wrap gap-x-3 gap-y-1">
					{!!result.status && (
						<AppText className="text-sm darker-text">Status: {result.status}</AppText>
					)}
					{!!result.departureTime && (
						<AppText className="text-sm darker-text">
							Departure: {result.departureTime}
						</AppText>
					)}
					{!!result.arrivalTime && (
						<AppText className="text-sm darker-text">
							Arrival: {result.arrivalTime}
						</AppText>
					)}
					{!!result.terminal && (
						<AppText className="text-sm darker-text">
							Terminal: {result.terminal}
						</AppText>
					)}
					{!!result.gate && (
						<AppText className="text-sm darker-text">Gate: {result.gate}</AppText>
					)}
				</View>
			</View>
		);
	}

	return (
		<View className={clsx("flex-1 px-4 flex-row items-center")}>
			<AppText className="text-4xl font-semibold flex-1">{result.value}</AppText>
			{!!result.secondary && (
				<AppText className="text-neutral-600 dark:text-neutral-400">
					{result.secondary}
				</AppText>
			)}
		</View>
	);
}

const ItemRow = observer(({ item, index }: { item: Item; index: number }) => {
	const store = useStore();
	const isActive = index === store.ui.selectedIndex;
	const displayName =
		item.type === ItemType.APPLICATION && item.localizedName?.trim()
			? item.localizedName
			: item.name;

	// this is used for things like calculator results
	if (item.type === ItemType.TEMPORARY_RESULT) {
		if (store.ui.temporaryResult == null) {
			return null;
		}

		return (
			<View
				className={clsx("flex-row items-center rounded-lg py-6", {
					highlight: isActive,
				})}
			>
				<TemporaryResultView
					result={store.ui.temporaryResult}
					isActive={isActive}
				/>
			</View>
		);
	}

	return (
		<TouchableOpacity
			onPress={() => {
				store.ui.setSelectedIndex(index);
				store.keystroke.simulateEnter();
			}}
		>
			<View
				className={clsx("flex-1 flex-row items-center px-3 h-12 rounded-xl", {
					"bg-accent": isActive,
				})}
			>
				{item.isRunning && (
					<View
						className={clsx(
							"absolute bottom-1 left-[19px] h-[3px] w-[3px] rounded-full bg-neutral-600 dark:bg-neutral-400",
						)}
					/>
				)}
				{!!item.url && item.type !== ItemType.BOOKMARK && (
					<FileIcon url={item.url} className={"w-6 h-6"} />
				)}
				{item.type !== ItemType.CUSTOM && !!item.icon && (
					<AppText>{item.icon}</AppText>
				)}
				{item.type === ItemType.CUSTOM && !!item.icon && (
					<View className="w-6 h-6 rounded items-center justify-center bg-white dark:bg-black">
						<Image
							// @ts-expect-error
							source={Icons[item.icon]}
							style={{
								tintColor: item.color,
								height: 16,
								width: 16,
							}}
						/>
					</View>
				)}
				{!!item.iconImage && (
					<Image
						source={item.iconImage}
						className="w-6 h-6"
						resizeMode="contain"
					/>
				)}

				{item.type === ItemType.BOOKMARK && !!item.url && (
					<Favicon url={item.url} fallback={item.faviconFallback} />
				)}

				{(Platform.OS === "macos" || Platform.OS === "ios") &&
					!!item.IconComponent && <item.IconComponent />}
				<AppText
					numberOfLines={1}
					className={clsx("ml-3 text max-w-xl", {
						"text-white": isActive,
					})}
				>
					{displayName}
				</AppText>

				<View className="flex-1" />

				{item.type === ItemType.BOOKMARK && (
					<AppText
						className={clsx("darker-text text-xs", {
							"text-white dark:text-neutral-200": isActive,
						})}
					>
						Browser Bookmark
					</AppText>
				)}
				{item.type === ItemType.USER_SCRIPT && (
					<AppText
						className={clsx("darker-text text-xs", {
							"text-white dark:text-neutral-200": isActive,
						})}
					>
						Script
					</AppText>
				)}

				{item.type === ItemType.CUSTOM && (
					<AppText
						className={clsx("darker-text text-xs", {
							"text-white dark:text-neutral-200": isActive,
						})}
					>
						Custom
					</AppText>
				)}

				{!!item.subName && (
					<AppText
						className={clsx("darker-text text-xs", {
							"text-white dark:text-white": isActive,
						})}
					>
						{item.subName}
					</AppText>
				)}

				{item.type === ItemType.FILE && !!item.url && (
					<AppText
						className={clsx("darker-text text-xs", {
							"text-white dark:text-white": isActive,
						})}
					>
						{item.url.slice(0, 45)}
					</AppText>
				)}

				{!!store.ui.shortcuts[item.id] && (
					<View className="flex-row gap-1 items-center">
						{renderToKeys(store.ui.shortcuts[item.id])}
					</View>
				)}
				{item.type === ItemType.BOOKMARK && !!item.bookmarkFolder && (
					<AppText className="flex-row gap-1 items-center">{`${item.bookmarkFolder.substring(
						0,
						16,
					)}${item.bookmarkFolder.length > 16 ? "..." : ""}`}</AppText>
				)}
			</View>
		</TouchableOpacity>
	);
});

const EmptyComponent = () => {
	return (
		<View className="flex-1 items-center justify-center">
			<AppText className="text-neutral-300 dark:text-neutral-500 text-5xl font-thin">
				[ ]
			</AppText>
		</View>
	);
};

export const SearchWidget: FC = observer(() => {
	const store = useStore();
	const focused = store.ui.focusedWidget === Widget.SEARCH;
	const selectedIndex = store.ui.selectedIndex;
	const listRef = useRef<LegendListRef | null>(null);
	const items = store.ui.searchItems;

	useEffect(() => {
		if (focused && items.length && selectedIndex < items.length) {
			listRef.current?.scrollToIndex({
				index: selectedIndex,
				viewOffset: 80,
			});
		}
	}, [focused, selectedIndex, items]);

	return (
		<View
			className={clsx({
				"flex-1": !!store.ui.query,
			})}
		>
			<View className="flex-row items-center gap-2 px-3">
				<MainInput className="flex-1" hideIcon />
			</View>

			{!!store.ui.query && (
				<>
					<LoadingBar />
					<LegendList
						style={STYLES.list}
						contentContainerStyle={STYLES.contentContainer}
						ref={listRef}
						data={items}
						keyExtractor={(item) => item.id}
						renderItem={ItemRow}
						showsVerticalScrollIndicator={false}
						ListEmptyComponent={EmptyComponent}
						recycleItems
						maintainVisibleContentPosition={false}
					/>

					<View className="py-2 px-4 flex-row items-center justify-end gap-1 subBg border-t border-color">
						{store.ui.currentItem?.type === ItemType.CUSTOM && (
							<>
								<AppText className="text-xs darker-text mr-1">Edit</AppText>
								<Key symbol={"⌘"} />
								<Key symbol={"E"} />
								<View className="mx-2" />
								<AppText className="text-xs darker-text mr-1">Delete</AppText>
								<Key symbol={"⇧"} />
								<Key symbol={"⌫"} />
								<View className="mx-2" />
							</>
						)}
						<AppText className="text-xs darker-text mr-1">Translate</AppText>
						<Key symbol={"⇧"} />
						<Key symbol={"⏎"} />
						{!items.length && (
							<>
								<View className="mx-2" />
								<AppText
									className={clsx("text-xs darker-text mr-1", {
										"font-semibold": !items.length,
									})}
								>
									Search
								</AppText>
								<Key symbol={"⌘"} />
								<Key symbol={"⏎"} />
							</>
						)}
						<View className="mx-2" />
						<AppText
							className={clsx("text-xs darker-text mr-1", {
								"font-semibold": !items.length,
							})}
						>
							Browser Search
						</AppText>
						{!!items.length && <Key symbol={"⌘"} />}
						<Key symbol={"⏎"} primary={!items.length} />
						{!!items.length && (
							<>
								<View className="mx-2" />
								<AppText
									className={clsx("text-xs mr-1", {
										"font-semibold": !!items.length,
									})}
								>
									Select
								</AppText>
								<Key symbol={"⏎"} primary />
							</>
						)}
					</View>
				</>
			)}
		</View>
	);
});

const STYLES = StyleSheet.create({
	list: {
		flex: 1,
		marginTop: 4,
	},
	contentContainer: {
		flexGrow: 1,
		paddingHorizontal: 8,
		paddingVertical: 8,
	},
});
