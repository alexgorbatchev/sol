import type { ViewProps } from "react-native-macos";

type MacOSTouchableProps = Pick<ViewProps, "enableFocusRing" | "onMouseEnter" | "onMouseLeave">;

declare module "react-native" {
	interface TouchableWithoutFeedbackProps extends MacOSTouchableProps {}
}
