import { AppText } from "components/AppText";
import { observer } from "mobx-react-lite";
import type { FC } from "react";
import { View } from "react-native";
import { useStore } from "store";
import { Widget } from "stores/ui.store";
import { Key } from "./Key";

export const PermissionsBar: FC = observer(() => {
	const store = useStore();

	if (store.ui.query) {
		return null;
	}

	if (store.ui.calendarAuthorizationStatus === "notDetermined") {
		return (
			<View className="subBg flex-row items-center justify-end gap-1 py-2 px-4">
				<AppText className={"text-xs darker-text mr-1"}>
					Grant calendar access
				</AppText>
				<Key symbol={"⏎"} />
			</View>
		);
	}

	if (!store.ui.isAccessibilityTrusted) {
		return (
			<View className="subBg flex-row items-center justify-end gap-1 py-2 px-4">
				<AppText className={"text-xs darker-text mr-1"}>
					Grant accessibility access
				</AppText>
				<Key symbol={"⏎"} />
			</View>
		);
	}

	if (!store.ui.hasDismissedGettingStarted) {
		return (
			<View className="subBg flex-row justify-end items-center gap-1 py-2 px-4 ">
				<AppText className={"text-xs darker-text mr-1"}>
					Seems you just installed Sol, check out the getting started
				</AppText>
				<Key symbol={"⏎"} primary />
			</View>
		);
	}

	if (
		store.ui.focusedWidget === Widget.SEARCH &&
		store.calendar.upcomingEvent
	) {
		return (
			<View className="subBg flex-row items-center justify-end gap-1 py-2 px-4">
				<AppText className={"text-xs mr-1"} numberOfLines={1}>
					Open Upcoming{" "}
					<AppText className="font-bold">
						{store.calendar.upcomingEvent.title}
					</AppText>
				</AppText>
				<Key symbol={"⏎"} primary />
			</View>
		);
	}

	return null;
});
