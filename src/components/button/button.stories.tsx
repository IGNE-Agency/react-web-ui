import DeleteIcon from "@material-design-icons/svg/outlined/delete.svg?react";
import SaveIcon from "@material-design-icons/svg/outlined/save.svg?react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "../icon/index.ts";
import { type ReactElement, useState } from "react";
import {
	expect,
	fn,
	userEvent,
	waitFor,
} from "storybook/test";
import { mappedArg } from "../../lib/storybook/mapped-arg.ts";
import { Button, type ButtonProps } from "./button.tsx";

const LABEL = "Save invoice";
const ICONS = {
	save: <Icon svg={SaveIcon} label="" />,
	delete: <Icon svg={DeleteIcon} label="" />,
};

const meta = {
	parameters: {
		designSystem: [
			{
				page: "Principles/Interaction",
				section:
					"An icon-only control always has a tooltip and an accessible name",
			},
			{
				page: "Foundation/Motion",
				section:
					"Every wait has an indicator, and that indicator keeps changing",
			},
		],
	},
	component: Button,
	args: {
		children: LABEL,
		onClick: fn(),
	},
	argTypes: {
		icon: {
			options: Object.keys(ICONS),
			mapping: ICONS,
			control: "select",
		},
	},
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
	args: { variant: "primary" },
};

export const Secondary: Story = {
	args: { variant: "secondary" },
};

export const Tertiary: Story = {
	args: { variant: "tertiary" },
};

export const Danger: Story = {
	args: {
		variant: "primary",
		tone: "danger",
		children: "Delete invoice",
	},
};

export const Submit: Story = {
	args: { variant: "primary", type: "submit" },
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", { name: LABEL }),
		).toHaveAttribute("type", "submit");
	},
};

export const Small: Story = {
	args: { size: "sm" },
};

export const Medium: Story = {
	args: { size: "md" },
};

export const Large: Story = {
	args: { size: "lg" },
};

export const WithIcon: Story = {
	args: { icon: mappedArg(ICONS, "save") },
};

export const Disabled: Story = {
	tags: ["!dev", "!autodocs"],
	args: { disabled: true },
	play: async ({ args, canvas }) => {
		const button = canvas.getByRole("button", {
			name: LABEL,
		});

		await userEvent.tab();
		await expect(button).not.toHaveFocus();

		await userEvent.click(button);
		await userEvent.pointer({
			keys: "[TouchA]",
			target: button,
		});

		await expect(args.onClick).not.toHaveBeenCalled();
	},
};

export const Keyboard: Story = {
	tags: ["!dev", "!autodocs"],
	play: async ({ args, canvas }) => {
		const button = canvas.getByRole("button", {
			name: LABEL,
		});

		await userEvent.tab();
		await expect(button).toHaveFocus();

		await userEvent.keyboard("{Enter}");
		await expect(args.onClick).toHaveBeenCalledOnce();

		await userEvent.keyboard(" ");
		await expect(args.onClick).toHaveBeenCalledTimes(2);
	},
};

export const Mouse: Story = {
	tags: ["!dev", "!autodocs"],
	play: async ({ args, canvas }) => {
		await userEvent.click(
			canvas.getByRole("button", {
				name: LABEL,
			}),
		);

		await expect(args.onClick).toHaveBeenCalledOnce();
	},
};

export const Touch: Story = {
	tags: ["!dev", "!autodocs"],
	play: async ({ args, canvas }) => {
		await userEvent.pointer({
			keys: "[TouchA]",
			target: canvas.getByRole("button", {
				name: LABEL,
			}),
		});

		await expect(args.onClick).toHaveBeenCalledOnce();
	},
};

export const Busy: Story = {
	args: {
		variant: "primary",
		icon: mappedArg(ICONS, "save"),
		busy: true,
	},
	play: async ({ canvas }) => {
		const button = canvas.getByRole("button", {
			name: LABEL,
		});

		await expect(button).toHaveAttribute(
			"aria-disabled",
			"true",
		);
		await waitFor(() =>
			expect(button).toHaveAttribute("aria-busy", "true"),
		);
	},
};

export const BusyRefusesInput: Story = {
	tags: ["!dev", "!autodocs"],
	args: { busy: true },
	play: async ({ args, canvas }) => {
		const button = canvas.getByRole("button", {
			name: LABEL,
		});

		await userEvent.tab();
		await expect(button).toHaveFocus();

		await userEvent.keyboard("{Enter}");
		await userEvent.keyboard(" ");
		await userEvent.click(button);
		await userEvent.pointer({
			keys: "[TouchA]",
			target: button,
		});

		await expect(args.onClick).not.toHaveBeenCalled();
	},
};

const BusyOnPress = (args: ButtonProps): ReactElement => {
	const [busy, setBusy] = useState(false);

	return (
		<Button
			{...args}
			busy={busy}
			onClick={event => {
				args.onClick?.(event);
				setBusy(true);
			}}
		/>
	);
};

export const BusyKeepsFocus: Story = {
	tags: ["!dev", "!autodocs"],
	render: BusyOnPress,
	play: async ({ args, canvas }) => {
		const button = canvas.getByRole("button", {
			name: LABEL,
		});

		await userEvent.tab();
		await userEvent.keyboard("{Enter}");
		await expect(args.onClick).toHaveBeenCalledOnce();

		await expect(button).toHaveFocus();
		await expect(button).toHaveAttribute(
			"aria-disabled",
			"true",
		);

		await userEvent.keyboard("{Enter}");
		await expect(args.onClick).toHaveBeenCalledOnce();
	},
};
