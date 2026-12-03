import LanguageIcon from "@material-design-icons/svg/outlined/language.svg?react";
import PersonIcon from "@material-design-icons/svg/outlined/person.svg?react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/index.ts";
import { Field } from "../field/index.ts";
import { Icon } from "../icon/index.ts";
import { useAppForm } from "../../lib/storybook/app-form.tsx";
import { STORY_COPY } from "../../lib/storybook/story-providers.tsx";
import type { ReactElement } from "react";
import { useArgs } from "storybook/preview-api";
import {
	expect,
	fn,
	spyOn,
	userEvent,
	waitFor,
	type within,
} from "storybook/test";
import {
	TextField,
	type TextFieldCopyProps,
	type TextFieldProps,
	TextInput,
} from "./index.ts";
import { TSFTextField } from "./tsf-text-field.tsx";

const COUNTER_MAX = 40;
const LABEL = "Name";
const VALUE = "Anna de Vries";
const WEBSITE_LABEL = "Website";
const WEBSITE_VALUE = "example";
const PREFIX = "https://";
const SUFFIX = ".nl";
const SEARCH_LABEL = "Search orders";
const SEARCH_ACTION_LABEL = "Search";
const COPYABLE: TextFieldCopyProps = { copyable: true };
const CHECK_TIME = 500;
const COPY_STATUS = "[role=status]";

const ControlledTextField = (
	args: TextFieldProps,
): ReactElement => {
	const [, updateArgs] = useArgs<TextFieldProps>();

	return (
		<TextField
			{...args}
			onValueChange={value => {
				args.onValueChange(value);
				updateArgs({ value });
			}}
		/>
	);
};

const ActionTextInput = (
	args: TextFieldProps,
): ReactElement => {
	const [, updateArgs] = useArgs<TextFieldProps>();
	return (
		<TextInput.Root
			value={args.value}
			onValueChange={value => {
				args.onValueChange(value);
				updateArgs({ value });
			}}
			disabled={args.disabled}>
			<TextInput.Label>{args.label}</TextInput.Label>
			<TextInput.Group>
				<TextInput.Input type="search" />
				<TextInput.Action
					render={
						<Button variant="tertiary" size="sm">
							{SEARCH_ACTION_LABEL}
						</Button>
					}
				/>
			</TextInput.Group>
		</TextInput.Root>
	);
};

const LabelRowTextInput = (
	args: TextFieldProps,
): ReactElement => {
	const [, updateArgs] = useArgs<TextFieldProps>();
	return (
		<TextInput.Root
			value={args.value}
			onValueChange={value => {
				args.onValueChange(value);
				updateArgs({ value });
			}}
			maxLength={args.maxLength}>
			<Field.LabelRow>
				<TextInput.Label>{args.label}</TextInput.Label>
				<TextInput.Counter />
			</Field.LabelRow>
			<TextInput.Group>
				<TextInput.Input />
			</TextInput.Group>
		</TextInput.Root>
	);
};

const PlainTextField = (
	args: TextFieldProps,
): ReactElement => <TextField {...args} />;

const SlowCheckedTextField = ({
	label,
}: TextFieldProps): ReactElement => {
	const form = useAppForm({ defaultValues: { name: "" } });
	return (
		<form.AppField
			name="name"
			validators={{
				onBlurAsync: () =>
					new Promise<undefined>(resolve => {
						setTimeout(resolve, CHECK_TIME);
					}),
			}}>
			{field => <field.TextField label={label} />}
		</form.AppField>
	);
};

const meta = {
	parameters: {
		designSystem: [
			{ page: "Patterns", section: "Where you type" },
			{
				page: "Principles/Accessibility",
				section: "A field takes no placeholder",
			},
			{
				page: "Principles/Interaction",
				section:
					"Everything you can reach with the keyboard shows the focus ring",
			},
			{
				page: "Principles/Accessibility",
				section:
					"A counter and a pending state do not announce per keystroke",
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
			primitive: {
				"TextInput.Root": TextInput.Root,
			},
			connector: { TSFTextField },
		},
	},
	component: TextField,
	render: ControlledTextField,
	args: {
		label: LABEL,
		value: "",
		onValueChange: fn(),
	},
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

type Canvas = ReturnType<typeof within>;

const textbox = (canvas: Canvas) =>
	canvas.getByRole("textbox", { name: LABEL });

export const Empty: Story = {};

export const Filled: Story = {
	args: { value: VALUE },
};

export const Disabled: Story = {
	args: {
		value: VALUE,
		disabled: true,
	},
};

export const ReadOnly: Story = {
	args: {
		value: VALUE,
		readOnly: true,
	},
};

export const Required: Story = {
	args: { requiredness: "required" },
};

export const Optional: Story = {
	args: { requiredness: "optional" },
};

export const Invalid: Story = {
	args: {
		errors: ["Enter a name."],
	},
};

export const Pending: Story = {
	args: {
		value: VALUE,
		pending: true,
	},
};

export const SlowCheck: Story = {
	tags: ["!dev", "!autodocs"],
	render: SlowCheckedTextField,
	play: async ({ canvas }) => {
		const status = canvas.getByRole("status");
		await expect(status).toBeEmptyDOMElement();

		await userEvent.type(textbox(canvas), VALUE);
		await userEvent.tab();

		await waitFor(() =>
			expect(status).toHaveTextContent(
				STORY_COPY.field.checking,
			),
		);
		await waitFor(() =>
			expect(status).toBeEmptyDOMElement(),
		);
	},
};

export const WithDescription: Story = {
	args: {
		description: "As it appears on the client's ID.",
	},
};

export const LabelHidden: Story = {
	args: { labelHidden: true },
};

export const WithIcon: Story = {
	args: { icon: <Icon svg={PersonIcon} label="" /> },
};

export const WithAffixes: Story = {
	args: {
		label: WEBSITE_LABEL,
		value: WEBSITE_VALUE,
		prefix: PREFIX,
		suffix: SUFFIX,
	},
};

export const WithCounter: Story = {
	args: {
		value: VALUE,
		maxLength: COUNTER_MAX,
	},
};

export const CounterNearLimit: Story = {
	args: {
		value: VALUE,
		maxLength: VALUE.length,
	},
};

export const CounterOverLimit: Story = {
	args: {
		value: VALUE,
		maxLength: VALUE.length - 1,
	},
};

export const Clearable: Story = {
	args: {
		value: VALUE,
		clearable: true,
	},
};

export const Copyable: Story = {
	args: {
		value: VALUE,
		...COPYABLE,
	},
};

export const AllInlays: Story = {
	args: {
		label: WEBSITE_LABEL,
		value: WEBSITE_VALUE,
		icon: <Icon svg={LanguageIcon} label="" />,
		prefix: PREFIX,
		suffix: SUFFIX,
		maxLength: COUNTER_MAX,
		clearable: true,
		...COPYABLE,
	},
};

export const WithAction: Story = {
	render: ActionTextInput,
	args: { label: SEARCH_LABEL, value: VALUE },
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", {
				name: SEARCH_ACTION_LABEL,
			}),
		).toBeEnabled();
	},
};

export const CounterBesideLabel: Story = {
	render: LabelRowTextInput,
	args: { value: VALUE, maxLength: COUNTER_MAX },
	play: async ({ canvas }) => {
		await expect(
			canvas.getByText(`${VALUE.length}/${COUNTER_MAX}`),
		).toBeVisible();
	},
};

export const Keyboard: Story = {
	tags: ["!dev", "!autodocs"],
	args: { value: undefined },
	render: PlainTextField,
	play: async ({ args, canvas }) => {
		const input = textbox(canvas);

		await userEvent.tab();
		await expect(input).toHaveFocus();

		await userEvent.keyboard(VALUE);
		await expect(input).toHaveValue(VALUE);
		await expect(
			args.onValueChange,
		).toHaveBeenLastCalledWith(VALUE, expect.anything());

		await userEvent.keyboard("{Backspace}");
		await expect(
			args.onValueChange,
		).toHaveBeenLastCalledWith(
			VALUE.slice(0, -1),
			expect.anything(),
		);

		await userEvent.keyboard(
			"{Control>}a{/Control}{Delete}",
		);
		await expect(input).toHaveValue("");
		await expect(
			args.onValueChange,
		).toHaveBeenLastCalledWith("", expect.anything());
	},
};

export const Mouse: Story = {
	tags: ["!dev", "!autodocs"],
	args: { value: undefined },
	render: PlainTextField,
	play: async ({ args, canvas }) => {
		const input = textbox(canvas);

		await userEvent.click(input);
		await expect(input).toHaveFocus();

		await userEvent.keyboard(VALUE);
		await expect(
			args.onValueChange,
		).toHaveBeenLastCalledWith(VALUE, expect.anything());
	},
};

export const Touch: Story = {
	tags: ["!dev", "!autodocs"],
	args: { value: undefined },
	render: PlainTextField,
	play: async ({ args, canvas }) => {
		const input = textbox(canvas);

		await userEvent.pointer({
			keys: "[TouchA]",
			target: input,
		});
		await expect(input).toHaveFocus();

		await userEvent.keyboard(VALUE);
		await expect(
			args.onValueChange,
		).toHaveBeenLastCalledWith(VALUE, expect.anything());
	},
};

const clearButton = (canvas: Canvas) =>
	canvas.getByRole("button", { name: STORY_COPY.clear });

export const ClearKeyboard: Story = {
	tags: ["!dev", "!autodocs"],
	args: {
		value: VALUE,
		clearable: true,
	},
	render: PlainTextField,
	play: async ({ args, canvas }) => {
		const input = textbox(canvas);
		const clear = clearButton(canvas);

		await userEvent.tab();
		await expect(input).toHaveFocus();
		await userEvent.tab();
		await expect(clear).toHaveFocus();

		await userEvent.keyboard("{Enter}");

		await expect(args.onValueChange).toHaveBeenCalledWith(
			"",
		);
		await expect(input).toHaveFocus();
	},
};

export const ClearMouse: Story = {
	tags: ["!dev", "!autodocs"],
	args: {
		value: VALUE,
		clearable: true,
	},
	render: PlainTextField,
	play: async ({ args, canvas }) => {
		await userEvent.click(clearButton(canvas));

		await expect(args.onValueChange).toHaveBeenCalledWith(
			"",
		);
		await expect(textbox(canvas)).toHaveFocus();
	},
};

export const ClearTouch: Story = {
	tags: ["!dev", "!autodocs"],
	args: {
		value: VALUE,
		clearable: true,
	},
	render: PlainTextField,
	play: async ({ args, canvas }) => {
		await userEvent.pointer({
			keys: "[TouchA]",
			target: clearButton(canvas),
		});

		await expect(args.onValueChange).toHaveBeenCalledWith(
			"",
		);
		await expect(textbox(canvas)).toHaveFocus();
	},
};

export const Copy: Story = {
	tags: ["!dev", "!autodocs"],
	args: {
		value: VALUE,
		...COPYABLE,
	},
	play: async ({ canvas }) => {
		const writeText = spyOn(
			navigator.clipboard,
			"writeText",
		).mockResolvedValue();

		await userEvent.click(
			canvas.getByRole("button", {
				name: STORY_COPY.clipboard.copy,
			}),
		);

		await expect(writeText).toHaveBeenCalledWith(VALUE);
		await waitFor(() =>
			expect(
				canvas.getByRole("button", {
					name: STORY_COPY.clipboard.copied,
				}),
			).toBeInTheDocument(),
		);
		await expect(
			canvas.getByText(STORY_COPY.clipboard.copied, {
				selector: COPY_STATUS,
			}),
		).toBeInTheDocument();
	},
};

const expectSelectedByHand = async (canvas: Canvas) => {
	const input = textbox(canvas);
	await waitFor(() =>
		expect(
			canvas.getByRole("button", {
				name: STORY_COPY.clipboard.failed,
			}),
		).toBeInTheDocument(),
	);
	await expect(
		canvas.getByText(STORY_COPY.clipboard.failed, {
			selector: COPY_STATUS,
		}),
	).toBeInTheDocument();
	await expect(input).toHaveFocus();
	await expect(input).toHaveProperty("selectionStart", 0);
	await expect(input).toHaveProperty(
		"selectionEnd",
		VALUE.length,
	);
};

export const CopyRefused: Story = {
	tags: ["!dev", "!autodocs"],
	args: {
		value: VALUE,
		...COPYABLE,
	},
	play: async ({ canvas }) => {
		spyOn(
			navigator.clipboard,
			"writeText",
		).mockRejectedValue(
			new DOMException(
				"Write permission denied.",
				"NotAllowedError",
			),
		);

		await userEvent.click(
			canvas.getByRole("button", {
				name: STORY_COPY.clipboard.copy,
			}),
		);

		await expectSelectedByHand(canvas);
	},
};

export const CopyUnavailable: Story = {
	tags: ["!dev", "!autodocs"],
	args: {
		value: VALUE,
		...COPYABLE,
	},
	beforeEach: () => {
		Object.defineProperty(navigator, "clipboard", {
			value: undefined,
			configurable: true,
		});
		return () => {
			Reflect.deleteProperty(navigator, "clipboard");
		};
	},
	play: async ({ canvas }) => {
		await userEvent.click(
			canvas.getByRole("button", {
				name: STORY_COPY.clipboard.copy,
			}),
		);

		await expectSelectedByHand(canvas);
	},
};
