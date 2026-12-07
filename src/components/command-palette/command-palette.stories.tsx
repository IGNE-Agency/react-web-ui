import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	type Hotkey,
	HotkeysProvider,
	useHotkey,
} from "@tanstack/react-hotkeys";
import { type ComponentProps, useState } from "react";
import {
	expect,
	fn,
	screen,
	userEvent,
	waitFor,
} from "storybook/test";
import {
	useOpenArg,
	useOverlayFrame,
	withOverlayFrame,
} from "../../lib/storybook/overlay-frame.tsx";
import { roleGone } from "../../lib/storybook/waits.ts";
import { Button } from "../button/button.tsx";
import { Kbd } from "../kbd/kbd.tsx";
import { useHotkeyDisplay } from "../kbd/use-hotkey-display.ts";
import {
	CommandPalette,
	type CommandPaletteGroup,
} from "./command-palette.tsx";

type CommandPaletteExampleProps = ComponentProps<
	typeof CommandPalette.Root
>;

type Command = Readonly<{
	id: string;
	label: string;
	hotkey?: Hotkey;
	run: () => void;
}>;

type CommandGroup = CommandPaletteGroup<Command>;

const PALETTE = "Command palette";
const SEARCH = "Search commands";
const OPEN = "Search";
const NO_MATCHES = "No commands found";
const OPEN_HOTKEY = "Mod+K";

const newInvoice = fn().mockName("newInvoice");
const save = fn().mockName("save");
const goToInvoices = fn().mockName("goToInvoices");
const goToCustomers = fn().mockName("goToCustomers");

const COMMANDS: readonly CommandGroup[] = [
	{
		label: "Actions",
		items: [
			{
				id: "new-invoice",
				label: "New invoice",
				hotkey: "Mod+Shift+N",
				run: newInvoice,
			},
			{
				id: "save",
				label: "Save",
				hotkey: "Mod+S",
				run: save,
			},
		],
	},
	{
		label: "Go to",
		items: [
			{
				id: "invoices",
				label: "Invoices",
				hotkey: ["G", "I"],
				run: goToInvoices,
			},
			{
				id: "customers",
				label: "Customers",
				run: goToCustomers,
			},
		],
	},
];

const PaletteContent = () => {
	const { container } = useOverlayFrame();

	return (
		<CommandPalette.Content
			container={container}
			label={PALETTE}
			groups={COMMANDS}
			itemToStringValue={(command: Command) =>
				command.label
			}>
			<CommandPalette.Input label={SEARCH} />
			<CommandPalette.Empty>
				{NO_MATCHES}
			</CommandPalette.Empty>
			<CommandPalette.List>
				{(group: CommandGroup) => (
					<CommandPalette.Group
						key={group.label}
						items={group.items}>
						<CommandPalette.GroupLabel>
							{group.label}
						</CommandPalette.GroupLabel>
						<CommandPalette.Collection>
							{(command: Command) => (
								<CommandPalette.Item
									key={command.id}
									value={command}
									hotkey={command.hotkey}
									onClick={() => command.run()}>
									{command.label}
								</CommandPalette.Item>
							)}
						</CommandPalette.Collection>
					</CommandPalette.Group>
				)}
			</CommandPalette.List>
		</CommandPalette.Content>
	);
};

const PaletteExample = (
	props: CommandPaletteExampleProps,
) => {
	const display = useHotkeyDisplay(OPEN_HOTKEY);

	return (
		<CommandPalette.Root {...props}>
			<CommandPalette.Trigger
				render={
					<Button
						variant="secondary"
						aria-keyshortcuts={display?.ariaKeyShortcuts}>
						{OPEN}
						<Kbd
							aria-hidden
							variant="inline"
							hotkey={OPEN_HOTKEY}
						/>
					</Button>
				}
			/>
			<PaletteContent />
		</CommandPalette.Root>
	);
};

const ControlledPalette = (
	args: CommandPaletteExampleProps,
) => {
	const setOpen = useOpenArg();
	const { docs } = useOverlayFrame();

	return (
		<PaletteExample
			{...args}
			modal={docs ? false : args.modal}
			onOpenChange={(open, details) => {
				args.onOpenChange?.(open, details);
				setOpen(open);
			}}
		/>
	);
};

const HotkeyPalette = (
	args: CommandPaletteExampleProps,
) => {
	const [open, setOpen] = useState(false);
	useHotkey(OPEN_HOTKEY, () => setOpen(true));

	return (
		<PaletteExample
			{...args}
			open={open}
			onOpenChange={(next, details) => {
				args.onOpenChange?.(next, details);
				setOpen(next);
			}}
		/>
	);
};

const HotkeyPaletteOnWindows = (
	args: CommandPaletteExampleProps,
) => (
	<HotkeysProvider defaultOptions={{ platform: "windows" }}>
		<HotkeyPalette {...args} />
	</HotkeysProvider>
);

const option = (name: string) =>
	screen.findByRole("option", { name });

const highlighted = (name: string) =>
	waitFor(() =>
		expect(
			screen.getByRole("option", { name }),
		).toHaveAttribute("data-highlighted"),
	);

const meta = {
	component: CommandPalette.Root,
	render: ControlledPalette,
	decorators: [withOverlayFrame()],
	args: {
		open: true,
		onOpenChange: fn(),
	},
	argTypes: {
		open: { control: "boolean" },
	},
	parameters: {
		test: { clearMocks: true },
		designSystem: [
			{ page: "Patterns", section: "Above the page" },
			{
				page: "Patterns",
				section:
					"Every popup that lists things shares one surface and one row",
			},
			{
				page: "Principles/Interaction",
				section:
					"A shortcut names a letter, and a position only where the place is the point",
			},
			{ component: "components/kbd" },
		],
	},
} satisfies Meta<typeof CommandPalette.Root>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {
	play: async () => {
		await expect(
			await screen.findByRole("dialog", { name: PALETTE }),
		).toBeVisible();
		await expect(
			await screen.findByRole("combobox", { name: SEARCH }),
		).toHaveFocus();
		await highlighted("New invoice");
		await expect(await option("Save")).toHaveAttribute(
			"aria-keyshortcuts",
		);
		await expect(
			await option("Customers"),
		).not.toHaveAttribute("aria-keyshortcuts");
	},
};

export const Closed: Story = {
	args: { open: false },
};

export const NothingMatches: Story = {
	tags: ["!autodocs"],
	play: async () => {
		await userEvent.type(
			await screen.findByRole("combobox", { name: SEARCH }),
			"zzz",
		);
		await expect(
			await screen.findByText(NO_MATCHES),
		).toBeVisible();
	},
};

export const Keyboard: Story = {
	tags: ["!dev", "!autodocs"],
	args: { open: false },
	render: HotkeyPaletteOnWindows,
	play: async () => {
		await userEvent.keyboard("{Control>}k{/Control}");
		const search = await screen.findByRole("combobox", {
			name: SEARCH,
		});
		await expect(search).toHaveFocus();

		await userEvent.keyboard("{ArrowDown}");
		await highlighted("Save");
		await userEvent.keyboard("{Escape}");
		await roleGone("dialog");

		await userEvent.keyboard("{Control>}k{/Control}");
		await userEvent.type(
			await screen.findByRole("combobox", { name: SEARCH }),
			"cust",
		);
		await highlighted("Customers");
		await userEvent.keyboard("{Enter}");
		await roleGone("dialog");

		await expect(goToCustomers).toHaveBeenCalledOnce();
	},
};

export const Mouse: Story = {
	tags: ["!dev", "!autodocs"],
	args: { open: undefined },
	render: PaletteExample,
	play: async ({ canvas }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: OPEN }),
		);
		await userEvent.click(await option("Save"));
		await roleGone("dialog");
		await expect(save).toHaveBeenCalledOnce();
	},
};

export const Touch: Story = {
	tags: ["!dev", "!autodocs"],
	args: { open: undefined },
	render: PaletteExample,
	play: async ({ canvas }) => {
		await userEvent.pointer({
			keys: "[TouchA]",
			target: canvas.getByRole("button", { name: OPEN }),
		});
		await userEvent.pointer({
			keys: "[TouchA]",
			target: await option("Invoices"),
		});
		await roleGone("dialog");
		await expect(goToInvoices).toHaveBeenCalledOnce();
	},
};
