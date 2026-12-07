import ArchiveIcon from "@material-design-icons/svg/outlined/archive.svg?react";
import CommentIcon from "@material-design-icons/svg/outlined/comment.svg?react";
import DownloadIcon from "@material-design-icons/svg/outlined/download.svg?react";
import MoreVertIcon from "@material-design-icons/svg/outlined/more_vert.svg?react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	HotkeysProvider,
	useHotkey,
} from "@tanstack/react-hotkeys";
import type { ComponentProps } from "react";
import {
	expect,
	fn,
	screen,
	userEvent,
	waitFor,
} from "storybook/test";
import { roleGone } from "../../lib/storybook/waits.ts";
import {
	useOpenArg,
	useOverlayFrame,
	withOverlayFrame,
} from "../../lib/storybook/overlay-frame.tsx";
import { Button, IconButton } from "../button/button.tsx";
import { Menu } from "./menu.tsx";
import { Icon } from "../icon/index.ts";

type MenuExampleProps = ComponentProps<typeof Menu.Root>;

const ROW_ACTIONS = "Row actions";
const ACTIONS = "Actions";
const DOWNLOAD = "Download";
const ADD_COMMENT = "Add a comment";
const ARCHIVE = "Archive";
const EXPORT = "Export";
const DOWNLOAD_CSV = "Download as CSV";
const DOWNLOAD_PDF = "Download as PDF";

const VIEW = "View";
const WRAP_LINES = "Wrap lines";
const SHOW_HIDDEN = "Show hidden files";
const SORT_BY = "Sort by";
const SORT_NAME = "Name";
const SORT_DATE = "Date modified";
const SHARE = "Share";
const COPY_LINK = "Copy link";
const EMAIL = "Email";
const FILE = "File";
const SAVE = "Save";
const DUPLICATE = "Duplicate";
const PRINT = "Print";

const download = fn().mockName("download");
const save = fn().mockName("save");
const duplicate = fn().mockName("duplicate");
const copyLink = fn().mockName("copyLink");
const email = fn().mockName("email");
const sortChange = fn().mockName("sortChange");
const comment = fn().mockName("comment");
const exportCsv = fn().mockName("exportCsv");
const exportPdf = fn().mockName("exportPdf");

const MenuItems = () => {
	const { container } = useOverlayFrame();

	return (
		<Menu.Content container={container} sideOffset={8}>
			<Menu.Arrow />
			<Menu.Item onClick={download}>
				<Icon svg={DownloadIcon} label="" />
				{DOWNLOAD}
			</Menu.Item>
			<Menu.Item onClick={comment}>
				<Icon svg={CommentIcon} label="" />
				{ADD_COMMENT}
			</Menu.Item>
			<Menu.Item disabled>
				<Icon svg={ArchiveIcon} label="" />
				{ARCHIVE}
			</Menu.Item>
			<Menu.Separator />
			<Menu.Group>
				<Menu.GroupLabel>{EXPORT}</Menu.GroupLabel>
				<Menu.Item onClick={exportCsv}>
					{DOWNLOAD_CSV}
				</Menu.Item>
				<Menu.Item onClick={exportPdf}>
					{DOWNLOAD_PDF}
				</Menu.Item>
			</Menu.Group>
		</Menu.Content>
	);
};

const MenuExample = (props: MenuExampleProps) => (
	<Menu.Root {...props}>
		<Menu.Trigger
			render={
				<IconButton label={ROW_ACTIONS} variant="tertiary">
					<Icon svg={MoreVertIcon} label="" />
				</IconButton>
			}
		/>
		<MenuItems />
	</Menu.Root>
);

const TextTriggerMenu = (props: MenuExampleProps) => (
	<Menu.Root {...props}>
		<Menu.Trigger
			render={
				<Button variant="secondary">{ACTIONS}</Button>
			}
		/>
		<MenuItems />
	</Menu.Root>
);

const useControlledMenu = (
	args: MenuExampleProps,
): MenuExampleProps => {
	const setOpen = useOpenArg();
	const { docs } = useOverlayFrame();

	return {
		...args,
		modal: docs ? false : args.modal,
		onOpenChange: (open, details) => {
			args.onOpenChange?.(open, details);
			setOpen(open);
		},
	};
};

const ControlledMenu = (args: MenuExampleProps) => {
	const props = useControlledMenu(args);

	return <MenuExample {...props} />;
};

const ControlledTextTriggerMenu = (
	args: MenuExampleProps,
) => {
	const props = useControlledMenu(args);

	return <TextTriggerMenu {...props} />;
};

const item = (name: string) =>
	screen.findByRole("menuitem", { name });

const highlighted = (name: string) =>
	waitFor(() =>
		expect(
			screen.getByRole("menuitem", { name }),
		).toHaveFocus(),
	);

const meta = {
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
				page: "Foundation/Elevation",
				section:
					"A popup with an arrow casts one shadow around the whole silhouette",
			},
			{
				page: "Principles/Interaction",
				section:
					"An icon-only control always has a tooltip and an accessible name",
			},
		],
	},
	component: Menu.Root,
	render: ControlledMenu,
	decorators: [withOverlayFrame("medium")],
	args: {
		open: true,
		onOpenChange: fn(),
	},
	argTypes: {
		open: { control: "boolean" },
	},
} satisfies Meta<typeof Menu.Root>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {
	play: async () => {
		await expect(
			await screen.findByRole("group", {
				name: EXPORT,
			}),
		).toBeVisible();
		await expect(await item(ARCHIVE)).toHaveAttribute(
			"aria-disabled",
			"true",
		);
	},
};

export const TextTrigger: Story = {
	render: ControlledTextTriggerMenu,
};

export const Keyboard: Story = {
	tags: ["!dev", "!autodocs"],
	args: { open: undefined },
	render: MenuExample,
	play: async ({ canvas }) => {
		const trigger = canvas.getByRole("button", {
			name: ROW_ACTIONS,
		});

		await userEvent.tab();
		await expect(trigger).toHaveFocus();

		await userEvent.keyboard("{Enter}");
		await highlighted(DOWNLOAD);
		await userEvent.keyboard("{ArrowDown}");
		await highlighted(ADD_COMMENT);
		await userEvent.keyboard("{ArrowUp}");
		await highlighted(DOWNLOAD);
		await userEvent.keyboard("{End}");
		await highlighted(DOWNLOAD_PDF);
		await userEvent.keyboard("{Escape}");
		await roleGone("menu");
		await expect(trigger).toHaveFocus();

		await userEvent.keyboard(" ");
		await highlighted(DOWNLOAD);
		await userEvent.keyboard("{ArrowDown}");
		await highlighted(ADD_COMMENT);
		await userEvent.keyboard("{Enter}");
		await roleGone("menu");
		await expect(trigger).toHaveFocus();

		await userEvent.keyboard("{ArrowDown}");
		await highlighted(DOWNLOAD);
		await userEvent.keyboard("{ArrowUp}");
		await highlighted(DOWNLOAD_PDF);
		await userEvent.keyboard("{ArrowUp}");
		await highlighted(DOWNLOAD_CSV);
		await userEvent.keyboard(" ");
		await roleGone("menu");

		await expect(comment).toHaveBeenCalledOnce();
		await expect(exportCsv).toHaveBeenCalledOnce();
		await expect(download).not.toHaveBeenCalled();
		await expect(exportPdf).not.toHaveBeenCalled();
	},
};

export const Mouse: Story = {
	tags: ["!dev", "!autodocs"],
	args: { open: undefined },
	render: TextTriggerMenu,
	play: async ({ args, canvas }) => {
		const trigger = canvas.getByRole("button", {
			name: ACTIONS,
		});

		await userEvent.click(trigger);
		await userEvent.click(await item(ARCHIVE));
		await expect(await item(ARCHIVE)).toBeInTheDocument();
		await userEvent.click(await item(DOWNLOAD));
		await roleGone("menu");

		await userEvent.click(trigger);
		await item(DOWNLOAD);
		await userEvent.click(document.body);
		await roleGone("menu");

		await expect(download).toHaveBeenCalledOnce();
		await expect(args.onOpenChange).toHaveBeenCalledTimes(
			4,
		);
	},
};

export const Touch: Story = {
	tags: ["!dev", "!autodocs"],
	args: { open: undefined },
	render: MenuExample,
	play: async ({ args, canvas }) => {
		const trigger = canvas.getByRole("button", {
			name: ROW_ACTIONS,
		});

		await userEvent.pointer({
			keys: "[TouchA]",
			target: trigger,
		});
		await userEvent.pointer({
			keys: "[TouchA]",
			target: await item(DOWNLOAD_PDF),
		});
		await roleGone("menu");

		await userEvent.pointer({
			keys: "[TouchA]",
			target: trigger,
		});
		await item(DOWNLOAD);
		await userEvent.pointer({
			keys: "[TouchA]",
			target: document.body,
		});
		await roleGone("menu");

		await expect(exportPdf).toHaveBeenCalledOnce();
		await expect(args.onOpenChange).toHaveBeenCalledTimes(
			4,
		);
	},
};

const FileMenuItems = () => {
	const { container } = useOverlayFrame();

	return (
		<Menu.Content container={container} sideOffset={8}>
			<Menu.Item hotkey="Mod+S" onClick={save}>
				{SAVE}
			</Menu.Item>
			<Menu.Item hotkey="Mod+Shift+D" onClick={duplicate}>
				{DUPLICATE}
			</Menu.Item>
			<Menu.Item hotkey="Mod+P" disabled>
				{PRINT}
			</Menu.Item>
			<Menu.Separator />
			<Menu.SubmenuRoot>
				<Menu.SubmenuTrigger>{SHARE}</Menu.SubmenuTrigger>
				<Menu.Content container={container}>
					<Menu.Item
						hotkey="Mod+Shift+C"
						onClick={copyLink}>
						{COPY_LINK}
					</Menu.Item>
					<Menu.Item onClick={email}>{EMAIL}</Menu.Item>
				</Menu.Content>
			</Menu.SubmenuRoot>
		</Menu.Content>
	);
};

const FileMenu = (props: MenuExampleProps) => {
	useHotkey("Mod+S", () => save());

	return (
		<Menu.Root {...props}>
			<Menu.Trigger
				render={<Button variant="secondary">{FILE}</Button>}
			/>
			<FileMenuItems />
		</Menu.Root>
	);
};

const ControlledFileMenu = (args: MenuExampleProps) => {
	const props = useControlledMenu(args);

	return <FileMenu {...props} />;
};

const FileMenuOnWindows = (props: MenuExampleProps) => (
	<HotkeysProvider defaultOptions={{ platform: "windows" }}>
		<FileMenu {...props} />
	</HotkeysProvider>
);

const ViewMenuItems = () => {
	const { container } = useOverlayFrame();

	return (
		<Menu.Content container={container} sideOffset={8}>
			<Menu.CheckboxItem defaultChecked hotkey="Alt+Z">
				{WRAP_LINES}
			</Menu.CheckboxItem>
			<Menu.CheckboxItem>{SHOW_HIDDEN}</Menu.CheckboxItem>
			<Menu.Separator />
			<Menu.Group>
				<Menu.GroupLabel>{SORT_BY}</Menu.GroupLabel>
				<Menu.RadioGroup
					defaultValue="name"
					onValueChange={sortChange}>
					<Menu.RadioItem value="name">
						{SORT_NAME}
					</Menu.RadioItem>
					<Menu.RadioItem value="date">
						{SORT_DATE}
					</Menu.RadioItem>
				</Menu.RadioGroup>
			</Menu.Group>
		</Menu.Content>
	);
};

const ViewMenu = (props: MenuExampleProps) => (
	<Menu.Root {...props}>
		<Menu.Trigger
			render={<Button variant="secondary">{VIEW}</Button>}
		/>
		<ViewMenuItems />
	</Menu.Root>
);

const ControlledViewMenu = (args: MenuExampleProps) => {
	const props = useControlledMenu(args);

	return <ViewMenu {...props} />;
};

const checkbox = (name: string) =>
	screen.findByRole("menuitemcheckbox", { name });

const radio = (name: string) =>
	screen.findByRole("menuitemradio", { name });

export const Shortcuts: Story = {
	render: ControlledFileMenu,
	play: async () => {
		await expect(await item(SAVE)).toHaveAttribute(
			"aria-keyshortcuts",
		);
		await expect(await item(SHARE)).not.toHaveAttribute(
			"aria-keyshortcuts",
		);
	},
};

export const ShortcutKeyboard: Story = {
	tags: ["!dev", "!autodocs"],
	args: { open: undefined },
	render: FileMenuOnWindows,
	play: async ({ canvas }) => {
		const trigger = canvas.getByRole("button", {
			name: FILE,
		});

		await userEvent.click(trigger);
		await expect(await item(SAVE)).toHaveAttribute(
			"aria-keyshortcuts",
			"Control+S",
		);
		await expect(await item(DUPLICATE)).toHaveAttribute(
			"aria-keyshortcuts",
			"Control+Shift+D",
		);
		await userEvent.keyboard("{Escape}");
		await roleGone("menu");

		await userEvent.keyboard("{Control>}s{/Control}");
		await expect(save).toHaveBeenCalledOnce();
	},
};

export const Submenu: Story = {
	tags: ["!dev", "!autodocs"],
	args: { open: undefined },
	render: FileMenu,
	play: async ({ canvas }) => {
		const trigger = canvas.getByRole("button", {
			name: FILE,
		});

		await userEvent.click(trigger);
		await userEvent.keyboard("{ArrowDown}");
		await highlighted(SAVE);
		await userEvent.keyboard("{End}");
		await highlighted(SHARE);
		await userEvent.keyboard("{ArrowRight}");
		await highlighted(COPY_LINK);
		await userEvent.keyboard("{ArrowLeft}");
		await roleGone("menuitem", { name: COPY_LINK });
		await highlighted(SHARE);
		await userEvent.keyboard("{Enter}");
		await highlighted(COPY_LINK);
		await userEvent.keyboard("{ArrowDown}");
		await highlighted(EMAIL);
		await userEvent.keyboard("{Enter}");
		await roleGone("menu");
		await expect(email).toHaveBeenCalledOnce();

		await userEvent.click(trigger);
		await userEvent.click(await item(SHARE));
		await userEvent.click(await item(COPY_LINK));
		await roleGone("menu");
		await expect(copyLink).toHaveBeenCalledOnce();

		await userEvent.pointer({
			keys: "[TouchA]",
			target: trigger,
		});
		await userEvent.pointer({
			keys: "[TouchA]",
			target: await item(SHARE),
		});
		await userEvent.pointer({
			keys: "[TouchA]",
			target: await item(EMAIL),
		});
		await roleGone("menu");
		await expect(email).toHaveBeenCalledTimes(2);
	},
};

export const CheckboxAndRadioItems: Story = {
	render: ControlledViewMenu,
	play: async () => {
		await expect(
			await checkbox(WRAP_LINES),
		).toHaveAttribute("aria-checked", "true");
		await expect(
			await checkbox(SHOW_HIDDEN),
		).toHaveAttribute("aria-checked", "false");
		await expect(await radio(SORT_NAME)).toHaveAttribute(
			"aria-checked",
			"true",
		);
	},
};

export const CheckboxAndRadioInput: Story = {
	tags: ["!dev", "!autodocs"],
	args: { open: undefined },
	render: ViewMenu,
	play: async ({ canvas }) => {
		const trigger = canvas.getByRole("button", {
			name: VIEW,
		});

		await userEvent.click(trigger);
		await userEvent.keyboard("{ArrowDown}");
		await userEvent.keyboard("{ArrowDown}");
		await waitFor(() =>
			expect(
				screen.getByRole("menuitemcheckbox", {
					name: SHOW_HIDDEN,
				}),
			).toHaveFocus(),
		);
		await userEvent.keyboard(" ");
		await expect(
			await checkbox(SHOW_HIDDEN),
		).toHaveAttribute("aria-checked", "true");

		await userEvent.click(await checkbox(WRAP_LINES));
		await expect(
			await checkbox(WRAP_LINES),
		).toHaveAttribute("aria-checked", "false");

		await userEvent.pointer({
			keys: "[TouchA]",
			target: await radio(SORT_DATE),
		});
		await expect(await radio(SORT_DATE)).toHaveAttribute(
			"aria-checked",
			"true",
		);
		await expect(sortChange).toHaveBeenCalledWith(
			"date",
			expect.anything(),
		);
	},
};
