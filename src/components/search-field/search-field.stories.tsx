import SearchIcon from "@material-design-icons/svg/outlined/search.svg?react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { STORY_COPY } from "../../lib/storybook/story-providers.tsx";
import { Icon } from "../icon/index.ts";
import type { ReactElement } from "react";
import { useArgs } from "storybook/preview-api";
import {
	expect,
	fn,
	userEvent,
	type within,
} from "storybook/test";
import {
	SearchField,
	type SearchFieldProps,
} from "./index.ts";
import { TSFSearchField } from "./tsf-search-field.tsx";

const LABEL = "Search clients";
const HIDDEN_LABEL =
	"Search clients by name or citizen service number";
const QUERY = "de Vries";

const ControlledSearchField = (
	args: SearchFieldProps,
): ReactElement => {
	const [, updateArgs] = useArgs<SearchFieldProps>();

	return (
		<SearchField
			{...args}
			onValueChange={value => {
				args.onValueChange(value);
				updateArgs({ value });
			}}
		/>
	);
};

const PlainSearchField = (
	args: SearchFieldProps,
): ReactElement => <SearchField {...args} />;

const meta = {
	parameters: {
		designSystem: [
			{ page: "Patterns", section: "Where you type" },
			{
				page: "Principles/Accessibility",
				section: "A field takes no placeholder",
			},
			{ component: "components/text-field" },
			{
				page: "Principles/Accessibility",
				section: "Decoration is `aria-hidden`",
			},
			{
				page: "Principles/Accessibility",
				section:
					"Focus returns after a part removes itself",
			},
			{
				component: "components/field",
				section:
					"Every control comes in three tiers, and the primitive draws the field frame",
			},
		],
		tiers: {
			connector: { TSFSearchField },
		},
	},
	component: SearchField,
	render: ControlledSearchField,
	args: {
		label: LABEL,
		icon: <Icon svg={SearchIcon} label="" />,
		value: "",
		onValueChange: fn(),
	},
} satisfies Meta<typeof SearchField>;

export default meta;

type Story = StoryObj<typeof meta>;

type Canvas = ReturnType<typeof within>;

const searchbox = (canvas: Canvas) =>
	canvas.getByRole("searchbox", { name: LABEL });

const clearButton = (canvas: Canvas) =>
	canvas.getByRole("button", { name: STORY_COPY.clear });

export const Empty: Story = {};

export const Filled: Story = {
	args: { value: QUERY },
};

export const Disabled: Story = {
	args: {
		value: QUERY,
		disabled: true,
	},
};

export const Pending: Story = {
	args: {
		value: QUERY,
		pending: true,
	},
};

export const WithDescription: Story = {
	args: {
		description:
			"Searches by name and citizen service number.",
	},
};

export const LabelHidden: Story = {
	args: {
		label: HIDDEN_LABEL,
		labelHidden: true,
	},
};

export const Keyboard: Story = {
	tags: ["!dev", "!autodocs"],
	args: { value: undefined },
	render: PlainSearchField,
	play: async ({ args, canvas }) => {
		const input = searchbox(canvas);

		await userEvent.tab();
		await expect(input).toHaveFocus();

		await userEvent.keyboard(QUERY);
		await expect(
			args.onValueChange,
		).toHaveBeenLastCalledWith(QUERY, expect.anything());
	},
};

export const ClearKeyboard: Story = {
	tags: ["!dev", "!autodocs"],
	args: { value: QUERY },
	render: PlainSearchField,
	play: async ({ args, canvas }) => {
		const input = searchbox(canvas);

		await userEvent.tab();
		await expect(input).toHaveFocus();
		await userEvent.tab();
		await expect(clearButton(canvas)).toHaveFocus();

		await userEvent.keyboard(" ");

		await expect(args.onValueChange).toHaveBeenCalledWith(
			"",
		);
		await expect(input).toHaveFocus();
	},
};

export const ClearMouse: Story = {
	tags: ["!dev", "!autodocs"],
	args: { value: QUERY },
	render: PlainSearchField,
	play: async ({ args, canvas }) => {
		await userEvent.click(clearButton(canvas));

		await expect(args.onValueChange).toHaveBeenCalledWith(
			"",
		);
		await expect(searchbox(canvas)).toHaveFocus();
	},
};

export const ClearTouch: Story = {
	tags: ["!dev", "!autodocs"],
	args: { value: QUERY },
	render: PlainSearchField,
	play: async ({ args, canvas }) => {
		await userEvent.pointer({
			keys: "[TouchA]",
			target: clearButton(canvas),
		});

		await expect(args.onValueChange).toHaveBeenCalledWith(
			"",
		);
		await expect(searchbox(canvas)).toHaveFocus();
	},
};
