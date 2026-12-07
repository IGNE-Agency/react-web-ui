import {
	type AppHotkey,
	type Hotkey,
	type HotkeyChord,
	type HotkeyPlatform,
	detectPlatform,
	formatForAria,
	formatForDisplay,
	useDefaultHotkeysOptions,
	useKeyboardLayout,
} from "@tanstack/react-hotkeys";
import { useSyncExternalStore } from "react";

/** A shortcut to show: a TanStack Hotkeys chord or sequence, or an app hotkey from `useAppHotkeys()`. */
export type KbdHotkey = Hotkey | AppHotkey;

/** One key of a shortcut: what its cap shows, and what a screen reader says for it. */
export type HotkeyKey = Readonly<{
	/** The cap's legend, such as `⌘` on a Mac or `Ctrl` elsewhere. */
	label: string;
	/** The key's name, such as `Cmd`, read where the label is a symbol. */
	name: string;
}>;

/** A shortcut laid out for the platform and keyboard it is shown on. */
export type HotkeyDisplay = Readonly<{
	/** The keys pressed together, one list per step of a sequence. */
	steps: readonly (readonly HotkeyKey[])[];
	/** The whole shortcut as one line, such as `⇧ ⌘ K` or `Ctrl+Shift+K`. */
	text: string;
	/** The value for `aria-keyshortcuts`, or `undefined` where the shortcut has none, such as a sequence. */
	ariaKeyShortcuts: string | undefined;
}>;

const subscribeToNothing = (): (() => void) => () => {};

/**
 * The platform the shortcut is shown on: the `HotkeysProvider`'s, or the one
 * the browser reports. Server output and hydration use Linux.
 *
 * @example
 * const platform = useHotkeyPlatform(); // "mac" on a Mac
 */
const useHotkeyPlatform = (): HotkeyPlatform => {
	const { platform } = useDefaultHotkeysOptions();
	return useSyncExternalStore(
		subscribeToNothing,
		() => platform ?? detectPlatform(),
		() => platform ?? "linux",
	);
};

/**
 * The steps of a hotkey: a chord is one step, a sequence one per chord.
 *
 * @example
 * hotkeySteps("Mod+K"); // -> ["Mod+K"]
 * hotkeySteps(["G", "I"]); // -> ["G", "I"]
 */
const hotkeySteps = (
	hotkey: Hotkey,
): readonly HotkeyChord[] =>
	typeof hotkey === "string" ? [hotkey] : hotkey;

/**
 * The hotkey to show: an app hotkey's effective one, which is `null` once the
 * user unbound it, or the hotkey itself.
 *
 * @example
 * effectiveHotkey("Mod+K"); // -> "Mod+K"
 */
const effectiveHotkey = (
	hotkey: KbdHotkey | undefined,
): Hotkey | null | undefined =>
	typeof hotkey === "object" && "~appHotkey" in hotkey
		? hotkey.hotkey
		: hotkey;

/**
 * How a shortcut reads on this platform and keyboard: its keys, its text and
 * its `aria-keyshortcuts` value. A physical key such as `[KeyQ]` is named by
 * the keyboard's layout where the browser reports one. Returns `undefined`
 * for no hotkey, or an app hotkey the user unbound.
 *
 * @example
 * const display = useHotkeyDisplay("Mod+K");
 * <button aria-keyshortcuts={display?.ariaKeyShortcuts}>Search</button>
 */
export const useHotkeyDisplay = (
	hotkey: KbdHotkey | undefined,
): HotkeyDisplay | undefined => {
	const platform = useHotkeyPlatform();
	const layoutMap = useKeyboardLayout() ?? undefined;
	const resolved = effectiveHotkey(hotkey);
	if (resolved === undefined || resolved === null) {
		return undefined;
	}
	const options = { platform, layoutMap };
	return {
		steps: hotkeySteps(resolved).map(step => {
			const labels = formatForDisplay(step, {
				...options,
				parts: true,
			});
			const names = formatForDisplay(step, {
				...options,
				parts: true,
				useSymbols: false,
			});
			return labels.map((label, index) => ({
				label,
				name: names[index] ?? label,
			}));
		}),
		text: formatForDisplay(resolved, options),
		ariaKeyShortcuts: formatForAria(resolved, options),
	};
};
