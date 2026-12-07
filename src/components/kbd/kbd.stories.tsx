import type { Meta, StoryObj } from "@storybook/react-vite";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
import type { ComponentProps } from "react";
import { expect, within } from "storybook/test";
import { Kbd } from "./kbd.tsx";

const OnMac = (args: ComponentProps<typeof Kbd>) => (
	<HotkeysProvider defaultOptions={{ platform: "mac" }}>
		<Kbd {...args} />
	</HotkeysProvider>
);

const OnWindows = (args: ComponentProps<typeof Kbd>) => (
	<HotkeysProvider defaultOptions={{ platform: "windows" }}>
		<Kbd {...args} />
	</HotkeysProvider>
);

const meta = {
	parameters: {
		designSystem: [
			{
				page: "Principles/Interaction",
				section:
					"A shortcut names a letter, and a position only where the place is the point",
			},
			{ component: "components/menu" },
		],
	},
	component: Kbd,
	args: {
		hotkey: "Mod+Shift+K",
	},
} satisfies Meta<typeof Kbd>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Key: Story = {};

export const Inline: Story = {
	args: { variant: "inline" },
};

export const Sequence: Story = {
	args: { hotkey: ["G", "I"] },
};

export const Position: Story = {
	args: { hotkey: "Mod+[KeyQ]" },
	parameters: {
		docs: {
			description: {
				story:
					"Bound to the key where Q sits on a US keyboard, labelled by the keyboard's own layout where the browser reports it: A on a French AZERTY keyboard.",
			},
		},
	},
};

export const Mac: Story = {
	render: OnMac,
	play: async ({ canvasElement }) => {
		const kbd = within(canvasElement);
		await expect(kbd.getByText("⌘")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
		await expect(kbd.getByText("Cmd")).toBeInTheDocument();
	},
};

export const MacInline: Story = {
	args: { variant: "inline" },
	render: OnMac,
	play: async ({ canvasElement }) => {
		const kbd = within(canvasElement);
		await expect(kbd.getByText("⇧ ⌘ K")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
		await expect(
			kbd.getByText("Shift Cmd K"),
		).toBeInTheDocument();
	},
};

export const Windows: Story = {
	render: OnWindows,
	play: async ({ canvasElement }) => {
		const kbd = within(canvasElement);
		await expect(kbd.getByText("Ctrl")).toBeVisible();
		await expect(kbd.getByText("Shift")).toBeVisible();
	},
};

export const WindowsInline: Story = {
	args: { variant: "inline" },
	render: OnWindows,
	play: async ({ canvasElement }) => {
		await expect(
			within(canvasElement).getByText("Ctrl+Shift+K"),
		).toBeVisible();
	},
};
