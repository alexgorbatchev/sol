import { AppText } from "components/AppText";
import { Key } from "components/Key";
import { solNative } from "lib/SolNative";
import { DateTime } from "luxon";
import { observer } from "mobx-react-lite";
import React, { type FC, useEffect } from "react";
import { TouchableOpacity, View } from "react-native";
import { useStore } from "store";
import { Widget } from "stores/ui.store";

export const CalendarWidget: FC = observer(() => {
	const store = useStore();
	const focused = store.ui.focusedWidget === Widget.CALENDAR;

	useEffect(() => {
		if (focused) {
			solNative.turnOnHorizontalArrowsListeners();
		} else {
			solNative.turnOffHorizontalArrowsListeners();
		}
	}, [focused]);

	if (store.ui.calendarAuthorizationStatus === "notDetermined") {
		return (
			<TouchableOpacity
				onPress={() => {
					solNative.requestCalendarAccess().then(() => {
						store.ui.getCalendarAccess();
					});
				}}
			>
				<View className="py-2 px-3">
					<AppText className="text-sm">Click to grant calendar access</AppText>
				</View>
			</TouchableOpacity>
		);
	}

	if (!store.calendar.upcomingEvent) {
		return null;
	}

	const lStart = DateTime.fromISO(store.calendar.upcomingEvent.date);
	const diff = Math.floor(lStart.diffNow().as("minutes"));

	return (
		<View className="px-2 py-2 flex-row items-center gap-1 border-t border-neutral-100 dark:border-neutral-700">
			<View
				className="h-2 w-2 rounded-full"
				style={{
					backgroundColor: store.calendar.upcomingEvent.color,
				}}
			/>
			<AppText className="font-semibold text-sm">
				{store.calendar.upcomingEvent.title?.trim()}
			</AppText>
			{diff > 0 ? (
				<AppText>
					<AppText className="text-sm text-neutral-500 dark:text-neutral-400">
						in{" "}
					</AppText>
					<AppText className="text-sm font-semibold">{diff}</AppText>
					<AppText className="text-sm text-neutral-500 dark:text-neutral-400">
						{" "}
						minutes
					</AppText>
				</AppText>
			) : (
				<AppText className="text-sm text-neutral-500 dark:text-neutral-400">
					has started
				</AppText>
			)}
			<View className="flex-1" />
			<Key
				title={store.calendar.upcomingEvent.eventLink ? "Join" : "Open"}
				symbol="return"
				primary
			/>
		</View>
	);
});
