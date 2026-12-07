import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { clsx } from "clsx";
import {
	type ComponentProps,
	createContext,
	type ReactNode,
	useRef,
} from "react";
import { useRequiredContext } from "../../lib/use-required-context.ts";
import { useCopy } from "../copy-provider/index.ts";
import { Kbd } from "../kbd/kbd.tsx";
import {
	type KbdHotkey,
	useHotkeyDisplay,
} from "../kbd/use-hotkey-display.ts";
import styles from "./command-palette.module.scss";

const CloseContext = createContext<(() => void) | null>(
	null,
);

const useClose = (): (() => void) =>
	useRequiredContext(CloseContext, "CommandPalette.Root");

export type CommandPaletteRootProps = Omit<
	BaseDialog.Root.Props,
	"actionsRef"
>;

/**
 * Holds the palette's open state for its parts. It renders no element of its
 * own. The app opens it with a hotkey of its own, or a `Trigger`.
 */
const Root = (
	props: CommandPaletteRootProps,
): ReactNode => {
	const actions = useRef<BaseDialog.Root.Actions>(null);

	return (
		<CloseContext value={() => actions.current?.close()}>
			<BaseDialog.Root actionsRef={actions} {...props} />
		</CloseContext>
	);
};

export type CommandPaletteTriggerProps = Omit<
	ComponentProps<typeof BaseDialog.Trigger>,
	"render"
> &
	Readonly<{
		/** The button to render, such as `<Button variant="secondary">Search</Button>`. */
		render: NonNullable<
			ComponentProps<typeof BaseDialog.Trigger>["render"]
		>;
	}>;

/**
 * A button that opens the palette. It renders whichever button it is given.
 *
 * @example
 * <CommandPalette.Trigger render={<Button variant="secondary">Search</Button>} />
 */
const Trigger = (
	props: CommandPaletteTriggerProps,
): ReactNode => <BaseDialog.Trigger {...props} />;

/** A run of related commands: a heading and its items. */
export type CommandPaletteGroup<ItemValue> = Readonly<{
	/** The group's heading, such as "Go to". */
	label: string;
	items: readonly ItemValue[];
}>;

export type CommandPaletteContentProps<ItemValue> =
	Readonly<
		Pick<
			BaseAutocomplete.Root.Props<ItemValue>,
			"filter" | "itemToStringValue"
		> & {
			/** The palette's name, such as "Command palette". */
			label: string;
			/** The element the palette is portalled into. @default document.body */
			container?: BaseDialog.Portal.Props["container"];
			className?: string;
			/** The `Input`, `Empty` and `List`. */
			children: ReactNode;
		} & (
				| {
						/** The commands, in groups, each rendered by a `Group` in the `List`. */
						groups: readonly CommandPaletteGroup<ItemValue>[];
						items?: never;
				  }
				| {
						/** The commands, in one list. */
						items: readonly ItemValue[];
						groups?: never;
				  }
			)
	>;

/**
 * The palette's surface above the page: a modal dialog holding a search
 * whose list is always open, its first match highlighted, so Enter runs it. A
 * hidden close button, named by the `CopyProvider`'s `close`, gives a way out
 * where there is no Escape key.
 */
const Content = <ItemValue,>({
	label,
	container,
	className,
	groups,
	items,
	filter,
	itemToStringValue,
	children,
}: CommandPaletteContentProps<ItemValue>): ReactNode => {
	const copy = useCopy();
	const search = {
		open: true,
		inline: true,
		autoHighlight: "always",
		keepHighlight: true,
		filter,
		itemToStringValue,
		children,
	} as const;

	return (
		<BaseDialog.Portal container={container}>
			<BaseDialog.Backdrop className={styles.backdrop} />
			<BaseDialog.Popup
				aria-label={label}
				className={clsx(styles.popup, className)}>
				{groups === undefined ? (
					<BaseAutocomplete.Root
						{...search}
						items={items}
					/>
				) : (
					<BaseAutocomplete.Root
						{...search}
						items={groups}
					/>
				)}
				<BaseDialog.Close className={styles.close}>
					{copy.close}
				</BaseDialog.Close>
			</BaseDialog.Popup>
		</BaseDialog.Portal>
	);
};

export type CommandPaletteInputProps = Omit<
	ComponentProps<typeof BaseAutocomplete.Input>,
	"aria-label" | "placeholder"
> &
	Readonly<{
		/** The search's name, kept hidden, such as "Search commands". */
		label: string;
	}>;

/** The search at the top of the palette, focused when it opens. */
const Input = ({
	label,
	className,
	...props
}: CommandPaletteInputProps): ReactNode => (
	<BaseAutocomplete.Input
		aria-label={label}
		className={clsx(styles.input, className)}
		{...props}
	/>
);

/** The matching commands, scrolling when they outgrow the palette. Its children render each item or group. */
const List = ({
	className,
	...props
}: ComponentProps<
	typeof BaseAutocomplete.List
>): ReactNode => (
	<BaseAutocomplete.List
		className={clsx(styles.list, className)}
		{...props}
	/>
);

/** What the palette says when nothing matches, such as "No commands found". */
const Empty = ({
	className,
	...props
}: ComponentProps<
	typeof BaseAutocomplete.Empty
>): ReactNode => (
	<BaseAutocomplete.Empty
		className={clsx(styles.empty, className)}
		{...props}
	/>
);

/** A run of related commands, given its own `items`. */
const Group = ({
	className,
	...props
}: ComponentProps<
	typeof BaseAutocomplete.Group
>): ReactNode => (
	<BaseAutocomplete.Group
		className={clsx(styles.group, className)}
		{...props}
	/>
);

/** The heading that names a `Group`. */
const GroupLabel = ({
	className,
	...props
}: ComponentProps<
	typeof BaseAutocomplete.GroupLabel
>): ReactNode => (
	<BaseAutocomplete.GroupLabel
		className={clsx(styles.groupLabel, className)}
		{...props}
	/>
);

export type CommandPaletteItemProps = ComponentProps<
	typeof BaseAutocomplete.Item
> &
	Readonly<{
		/**
		 * The shortcut that runs this command outside the palette, such as
		 * `"Mod+S"` or an app hotkey from `useAppHotkeys()`. It shows at the
		 * item's end and is announced as its `aria-keyshortcuts`; the app binds it.
		 */
		hotkey?: KbdHotkey;
	}>;

/**
 * One command. Clicking it, or Enter while it is highlighted, runs its
 * `onClick` and closes the palette.
 *
 * @example
 * <CommandPalette.Item value={command} hotkey="Mod+S" onClick={save}>Save</CommandPalette.Item>
 */
const Item = ({
	hotkey,
	onClick,
	className,
	children,
	...props
}: CommandPaletteItemProps): ReactNode => {
	const close = useClose();
	const display = useHotkeyDisplay(hotkey);

	return (
		<BaseAutocomplete.Item
			aria-keyshortcuts={display?.ariaKeyShortcuts}
			className={clsx(styles.item, className)}
			onClick={event => {
				onClick?.(event);
				close();
			}}
			{...props}>
			{children}
			{hotkey === undefined ? null : (
				<Kbd
					aria-hidden
					variant="inline"
					hotkey={hotkey}
					className={styles.shortcut}
				/>
			)}
		</BaseAutocomplete.Item>
	);
};

type CommandPaletteParts = Readonly<{
	Root: typeof Root;
	Trigger: typeof Trigger;
	Content: typeof Content;
	Input: typeof Input;
	List: typeof List;
	Empty: typeof Empty;
	Group: typeof Group;
	GroupLabel: typeof GroupLabel;
	Collection: typeof BaseAutocomplete.Collection;
	Item: typeof Item;
}>;

/**
 * A searchable list of commands in a dialog, over base-ui's `Dialog` and
 * `Autocomplete`. The app opens it with a hotkey of its own, and each item
 * shows the shortcut that runs it outside the palette.
 *
 * @example
 * const [open, setOpen] = useState(false);
 * useHotkey("Mod+K", () => setOpen(true));
 *
 * <CommandPalette.Root open={open} onOpenChange={setOpen}>
 *   <CommandPalette.Content label="Command palette" items={commands}>
 *     <CommandPalette.Input label="Search commands" />
 *     <CommandPalette.Empty>No commands found</CommandPalette.Empty>
 *     <CommandPalette.List>
 *       {(command: Command) => (
 *         <CommandPalette.Item key={command.id} value={command} hotkey={command.hotkey} onClick={command.run}>
 *           {command.label}
 *         </CommandPalette.Item>
 *       )}
 *     </CommandPalette.List>
 *   </CommandPalette.Content>
 * </CommandPalette.Root>
 */
export const CommandPalette: CommandPaletteParts = {
	Root,
	Trigger,
	Content,
	Input,
	List,
	Empty,
	Group,
	GroupLabel,
	Collection: BaseAutocomplete.Collection,
	Item,
};
