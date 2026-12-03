import LinkIcon from "@material-design-icons/svg/outlined/link.svg?react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "../icon/index.ts";
import type { ReactElement } from "react";
import { useArgs } from "storybook/preview-api";
import {
	expect,
	fn,
	userEvent,
	waitFor,
} from "storybook/test";
import { UrlField, type UrlFieldProps } from "./index.ts";
import { TSFUrlField } from "./tsf-url-field.tsx";

const LABEL = "Website";
const ERROR = "This is not a valid web address.";
const VALID = "https://voorbeeld.nl";
const INVALID = "voorbeeld";

const ControlledUrlField = (
	args: UrlFieldProps,
): ReactElement => {
	const [, updateArgs] = useArgs<UrlFieldProps>();

	return (
		<UrlField
			{...args}
			onValueChange={value => {
				args.onValueChange(value);
				updateArgs({ value });
			}}
		/>
	);
};

const PlainUrlField = (
	args: UrlFieldProps,
): ReactElement => <UrlField {...args} />;

const meta = {
	parameters: {
		designSystem: [
			{ page: "Patterns", section: "Where you type" },
			{ component: "components/text-field" },
			{
				component: "components/field",
				section:
					"Every control comes in three tiers, and the primitive draws the field frame",
			},
		],
		tiers: {
			connector: { TSFUrlField },
		},
	},
	component: UrlField,
	render: ControlledUrlField,
	args: {
		label: LABEL,
		icon: <Icon svg={LinkIcon} label="" />,
		value: "",
		onValueChange: fn(),
	},
} satisfies Meta<typeof UrlField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Valid: Story = {
	args: { value: VALID },
};

export const Invalid: Story = {
	args: {
		value: INVALID,
		errors: [ERROR],
	},
	play: async ({ canvas }) => {
		await waitFor(() =>
			expect(canvas.getByText(ERROR)).toBeVisible(),
		);
	},
};

export const Disabled: Story = {
	args: { value: VALID, disabled: true },
};

export const ReadOnly: Story = {
	args: { value: VALID, readOnly: true },
};

export const Required: Story = {
	args: { requiredness: "required" },
};

export const Optional: Story = {
	args: { requiredness: "optional" },
};

export const Pending: Story = {
	args: { value: VALID, pending: true },
};

export const WithDescription: Story = {
	args: {
		description: "Your company's website or profile page.",
	},
};

export const Clearable: Story = {
	args: {
		value: VALID,
		clearable: true,
	},
};

export const Keyboard: Story = {
	tags: ["!dev", "!autodocs"],
	args: { value: undefined },
	render: PlainUrlField,
	play: async ({ args, canvas }) => {
		const input = canvas.getByRole("textbox", {
			name: LABEL,
		});

		await userEvent.tab();
		await expect(input).toHaveFocus();
		await expect(input).toHaveAttribute("type", "url");
		await expect(input).toHaveAttribute("inputmode", "url");
		await expect(input).toHaveAttribute(
			"autocomplete",
			"url",
		);
		await expect(input).toHaveAttribute(
			"autocapitalize",
			"none",
		);
		await expect(input).toHaveAttribute(
			"spellcheck",
			"false",
		);

		await userEvent.keyboard(VALID);
		await expect(
			args.onValueChange,
		).toHaveBeenLastCalledWith(VALID, expect.anything());
	},
};
