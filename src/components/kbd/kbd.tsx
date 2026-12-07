import { clsx } from "clsx";
import type {
	ComponentPropsWithRef,
	ReactNode,
} from "react";
import style from "./kbd.module.scss";
import {
	type HotkeyKey,
	type KbdHotkey,
	useHotkeyDisplay,
} from "./use-hotkey-display.ts";

/** How a shortcut is drawn: each key on its own cap, or as one line of text. */
export type KbdVariant = "key" | "inline";

export type KbdProps = Omit<
	ComponentPropsWithRef<"kbd">,
	"children"
> &
	Readonly<{
		/** The shortcut, such as `"Mod+K"`, or an app hotkey from `useAppHotkeys()`. Unbound, nothing renders. */
		hotkey: KbdHotkey;
		/** Each key on its own cap, or the shortcut as one line, as in a menu. @default "key" */
		variant?: KbdVariant;
	}>;

const KeyName = ({ label, name }: HotkeyKey): ReactNode =>
	label === name ? (
		label
	) : (
		<>
			<span aria-hidden>{label}</span>
			<span className={style.name}>{name}</span>
		</>
	);

/**
 * A keyboard shortcut, laid out for the platform it is shown on: `⇧ ⌘ K` on a
 * Mac, `Ctrl+Shift+K` elsewhere. A symbol is read by its key's name.
 *
 * @example
 * <Kbd hotkey="Mod+K" />
 */
export const Kbd = ({
	hotkey,
	variant = "key",
	className,
	...props
}: KbdProps): ReactNode => {
	const display = useHotkeyDisplay(hotkey);
	if (display === undefined) {
		return null;
	}
	const keys = display.steps.flat();

	return (
		<kbd
			data-variant={variant}
			className={clsx(style.kbd, className)}
			{...props}>
			{variant === "inline" ? (
				keys.every(key => key.label === key.name) ? (
					display.text
				) : (
					<>
						<span aria-hidden>{display.text}</span>
						<span className={style.name}>
							{keys.map(key => key.name).join(" ")}
						</span>
					</>
				)
			) : (
				display.steps.map((step, stepIndex) => (
					// oxlint-disable-next-line react/no-array-index-key -- the steps of one shortcut never reorder
					<span key={stepIndex} className={style.step}>
						{step.map((key, keyIndex) => (
							// oxlint-disable-next-line react/no-array-index-key -- the keys of one chord never reorder
							<kbd key={keyIndex} className={style.key}>
								<KeyName {...key} />
							</kbd>
						))}
					</span>
				))
			)}
		</kbd>
	);
};
