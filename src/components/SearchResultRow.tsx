import { Icons } from "assets";
import clsx from "clsx";
import { AppText } from "components/AppText";
import Favicon from "components/Favicon";
import { FileIcon } from "components/FileIcon";
import { renderToKeys } from "lib/shortcuts";
import { observer } from "mobx-react-lite";
import { Image, Platform, TouchableOpacity, View } from "react-native";
import { useStore } from "store";
import { ItemType } from "stores/ui.store";

interface ISearchResultRowProps {
	item: Item;
	isActive: boolean;
	onPress?: () => void;
}

export const SearchResultRow = observer(
	({ item, isActive, onPress }: ISearchResultRowProps) => {
		const store = useStore();
		const displayName =
			item.type === ItemType.APPLICATION && item.localizedName?.trim()
				? item.localizedName
				: item.name;

		return (
			<TouchableOpacity onPress={onPress}>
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
						<AppText
							className={clsx("darker-text text-xs ml-2", {
								"text-white dark:text-neutral-200": isActive,
							})}
						>{`${item.bookmarkFolder.substring(
							0,
							16,
						)}${item.bookmarkFolder.length > 16 ? "..." : ""}`}</AppText>
					)}
				</View>
			</TouchableOpacity>
		);
	},
);
