import ChevronLeftIcon from "@material-design-icons/svg/outlined/chevron_left.svg?react";
import ChevronRightIcon from "@material-design-icons/svg/outlined/chevron_right.svg?react";
import FirstPageIcon from "@material-design-icons/svg/outlined/first_page.svg?react";
import LastPageIcon from "@material-design-icons/svg/outlined/last_page.svg?react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactElement } from "react";
import { useArgs } from "storybook/preview-api";
import {
	expect,
	fn,
	screen,
	userEvent,
	waitFor,
	type within,
} from "storybook/test";
import { STORY_COPY } from "../../lib/storybook/story-providers.tsx";
import { roleGone } from "../../lib/storybook/waits.ts";
import { IconButton } from "../button/button.tsx";
import { Icon } from "../icon/icon.tsx";
import {
	Pagination,
	type PaginationProps,
	type PaginationRootProps,
} from "./pagination.tsx";

const {
	pageSize: PAGE_SIZE_LABEL,
	first: FIRST_LABEL,
	previous: PREVIOUS_LABEL,
	next: NEXT_LABEL,
	last: LAST_LABEL,
} = STORY_COPY.pagination;

const THIRD_OF_TWELVE = STORY_COPY.pagination.index({
	pageIndex: 2,
	pageCount: 12,
	pageSize: 20,
});

const pageIndexChange = fn<
	(pageIndex: number) => void
>().mockName("onPageIndexChange");
const pageSizeChange = fn<
	(pageSize: number) => void
>().mockName("onPageSizeChange");

const PREVIOUS_BUTTON = (
	<IconButton label={PREVIOUS_LABEL} variant="tertiary">
		<Icon svg={ChevronLeftIcon} label="" />
	</IconButton>
);

const NEXT_BUTTON = (
	<IconButton label={NEXT_LABEL} variant="tertiary">
		<Icon svg={ChevronRightIcon} label="" />
	</IconButton>
);

const Controls = (): ReactElement => (
	<Pagination.Controls>
		<Pagination.First
			render={
				<IconButton label={FIRST_LABEL} variant="tertiary">
					<Icon svg={FirstPageIcon} label="" />
				</IconButton>
			}
		/>
		<Pagination.Previous render={PREVIOUS_BUTTON} />
		<Pagination.Next render={NEXT_BUTTON} />
		<Pagination.Last
			render={
				<IconButton label={LAST_LABEL} variant="tertiary">
					<Icon svg={LastPageIcon} label="" />
				</IconButton>
			}
		/>
	</Pagination.Controls>
);

const ControlledPagination = (
	args: PaginationProps,
): ReactElement => {
	const [, updateArgs] = useArgs<PaginationProps>();

	return (
		<Pagination
			{...args}
			onPageIndexChange={pageIndex => {
				args.onPageIndexChange(pageIndex);
				updateArgs({ pageIndex });
			}}
			onPageSizeChange={pageSize => {
				args.onPageSizeChange(pageSize);
				updateArgs({ pageSize, pageIndex: 0 });
			}}
		/>
	);
};

const PlainPagination = (
	args: PaginationProps,
): ReactElement => <Pagination {...args} />;

const rootOf = ({
	pageIndex,
	pageCount,
	pageSize,
	pageSizes,
	onPageIndexChange,
	onPageSizeChange,
}: PaginationProps): PaginationRootProps => ({
	pageIndex,
	pageCount,
	pageSize,
	pageSizes,
	onPageIndexChange,
	onPageSizeChange,
});

const ControlsOnly = (
	args: PaginationProps,
): ReactElement => (
	<Pagination.Root {...rootOf(args)}>
		<Pagination.Index />
		<Controls />
	</Pagination.Root>
);

const PreviousAndNext = (
	args: PaginationProps,
): ReactElement => (
	<Pagination.Root {...rootOf(args)}>
		<Pagination.Previous render={PREVIOUS_BUTTON} />
		<Pagination.Index />
		<Pagination.Next render={NEXT_BUTTON} />
	</Pagination.Root>
);

const meta = {
	parameters: {
		layout: "padded",
		designSystem: [
			{ page: "Patterns", section: "Finding your way" },
			{
				page: "Principles/Accessibility",
				section:
					"Every control has a name, from exactly one mechanism",
			},
			{
				page: "Principles/Interaction",
				section:
					"Everything you can reach with the keyboard shows the focus ring",
			},
			{ component: "components/button" },
			{ component: "components/select-field" },
		],
		test: { clearMocks: true },
	},
	component: Pagination,
	render: ControlledPagination,
	args: {
		pageIndex: 2,
		pageCount: 12,
		pageSize: 20,
		pageSizes: [10, 20, 50, 100],
		onPageIndexChange: pageIndexChange,
		onPageSizeChange: pageSizeChange,
	},
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

type Canvas = ReturnType<typeof within>;

const button = (canvas: Canvas, name: string) =>
	canvas.getByRole("button", { name });

const pageSizeControl = (canvas: Canvas) =>
	canvas.getByRole("combobox", { name: PAGE_SIZE_LABEL });

const unavailable = (element: HTMLElement) =>
	expect(element).toHaveAttribute("aria-disabled", "true");

const available = (element: HTMLElement) =>
	expect(element).not.toHaveAttribute("aria-disabled");

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByText(THIRD_OF_TWELVE, {
				selector: "[role=status]",
			}),
		).toBeInTheDocument();
		await expect(pageSizeControl(canvas)).toHaveTextContent(
			"20",
		);
		await available(button(canvas, FIRST_LABEL));
		await available(button(canvas, PREVIOUS_LABEL));
		await available(button(canvas, NEXT_LABEL));
		await available(button(canvas, LAST_LABEL));
	},
};

export const FirstPage: Story = {
	args: { pageIndex: 0 },
	play: async ({ canvas }) => {
		await unavailable(button(canvas, FIRST_LABEL));
		await unavailable(button(canvas, PREVIOUS_LABEL));
		await available(button(canvas, NEXT_LABEL));
		await available(button(canvas, LAST_LABEL));
	},
};

export const LastPage: Story = {
	args: { pageIndex: 11 },
	play: async ({ canvas }) => {
		await available(button(canvas, FIRST_LABEL));
		await available(button(canvas, PREVIOUS_LABEL));
		await unavailable(button(canvas, NEXT_LABEL));
		await unavailable(button(canvas, LAST_LABEL));
	},
};

export const SinglePage: Story = {
	args: { pageIndex: 0, pageCount: 1 },
	play: async ({ canvas }) => {
		await unavailable(button(canvas, FIRST_LABEL));
		await unavailable(button(canvas, PREVIOUS_LABEL));
		await unavailable(button(canvas, NEXT_LABEL));
		await unavailable(button(canvas, LAST_LABEL));
	},
};

export const PageSizeNotOnOffer: Story = {
	args: { pageSize: 25 },
	play: async ({ canvas }) => {
		await userEvent.click(pageSizeControl(canvas));

		const options = await screen.findAllByRole("option");
		await expect(
			options.map(option => option.textContent),
		).toEqual(["10", "20", "25", "50", "100"]);
		await userEvent.keyboard("{Escape}");
		await roleGone("listbox");
	},
};

export const WithoutPageSize: Story = {
	render: ControlsOnly,
};

export const StepButtons: Story = {
	render: PreviousAndNext,
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("status"),
		).toHaveTextContent(THIRD_OF_TWELVE);
		await available(button(canvas, PREVIOUS_LABEL));
		await available(button(canvas, NEXT_LABEL));
		await expect(
			canvas.queryByRole("button", { name: FIRST_LABEL }),
		).not.toBeInTheDocument();
	},
};

export const Keyboard: Story = {
	tags: ["!dev", "!autodocs"],
	render: PlainPagination,
	play: async ({ canvas }) => {
		const control = pageSizeControl(canvas);

		await userEvent.tab();
		await expect(control).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await waitFor(() =>
			expect(
				screen.getByRole("option", { name: "20" }),
			).toHaveAttribute("data-highlighted"),
		);
		await userEvent.keyboard("{ArrowDown}{Enter}");
		await roleGone("listbox");
		await expect(control).toHaveFocus();
		await expect(pageSizeChange).toHaveBeenCalledWith(50);

		await userEvent.tab();
		await expect(button(canvas, FIRST_LABEL)).toHaveFocus();
		await userEvent.tab();
		await expect(
			button(canvas, PREVIOUS_LABEL),
		).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			1,
		);

		await userEvent.tab();
		await expect(button(canvas, NEXT_LABEL)).toHaveFocus();
		await userEvent.keyboard(" ");
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			3,
		);

		await userEvent.tab();
		await expect(button(canvas, LAST_LABEL)).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			11,
		);
	},
};

export const KeyboardAtTheEnd: Story = {
	tags: ["!dev", "!autodocs"],
	args: { pageIndex: 11 },
	render: PlainPagination,
	play: async ({ canvas }) => {
		const next = button(canvas, NEXT_LABEL);

		next.focus();
		await userEvent.keyboard("{Enter}");
		await userEvent.keyboard(" ");

		await expect(next).toHaveFocus();
		await expect(pageIndexChange).not.toHaveBeenCalled();
	},
};

export const Mouse: Story = {
	tags: ["!dev", "!autodocs"],
	render: PlainPagination,
	play: async ({ canvas }) => {
		await userEvent.click(button(canvas, FIRST_LABEL));
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			0,
		);

		await userEvent.click(button(canvas, NEXT_LABEL));
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			3,
		);

		await userEvent.click(pageSizeControl(canvas));
		await userEvent.click(
			await screen.findByRole("option", { name: "100" }),
		);
		await roleGone("listbox");
		await expect(pageSizeChange).toHaveBeenCalledWith(100);
	},
};

export const MouseAtTheStart: Story = {
	tags: ["!dev", "!autodocs"],
	args: { pageIndex: 0 },
	render: PlainPagination,
	play: async ({ canvas }) => {
		await userEvent.click(button(canvas, FIRST_LABEL));
		await userEvent.click(button(canvas, PREVIOUS_LABEL));

		await expect(pageIndexChange).not.toHaveBeenCalled();
	},
};

export const Touch: Story = {
	tags: ["!dev", "!autodocs"],
	render: PlainPagination,
	play: async ({ canvas }) => {
		await userEvent.pointer({
			keys: "[TouchA]",
			target: button(canvas, LAST_LABEL),
		});
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			11,
		);

		await userEvent.pointer({
			keys: "[TouchA]",
			target: pageSizeControl(canvas),
		});
		await userEvent.pointer({
			keys: "[TouchA]",
			target: await screen.findByRole("option", {
				name: "10",
			}),
		});
		await roleGone("listbox");
		await expect(pageSizeChange).toHaveBeenCalledWith(10);
	},
};

const PageNumbersRow = (
	args: PaginationProps,
): ReactElement => (
	<Pagination.Root {...rootOf(args)}>
		<Pagination.Controls>
			<Pagination.Previous render={PREVIOUS_BUTTON} />
			<Pagination.Pages />
			<Pagination.Next render={NEXT_BUTTON} />
		</Pagination.Controls>
	</Pagination.Root>
);

const ControlledPageNumbers = (
	args: PaginationProps,
): ReactElement => {
	const [, updateArgs] = useArgs<PaginationProps>();

	return (
		<PageNumbersRow
			{...args}
			onPageIndexChange={pageIndex => {
				args.onPageIndexChange(pageIndex);
				updateArgs({ pageIndex });
			}}
		/>
	);
};

const pageName = (pageIndex: number, pageCount = 12) =>
	STORY_COPY.pagination.page({ pageIndex, pageCount });

const shownPages = (
	canvas: Canvas,
	pageCount = 12,
): readonly string[] => {
	const names = new Set(
		Array.from({ length: pageCount }, (_, pageIndex) =>
			pageName(pageIndex, pageCount),
		),
	);
	const buttons: readonly HTMLElement[] =
		canvas.getAllByRole("button");
	return buttons
		.map(
			element => element.getAttribute("aria-label") ?? "",
		)
		.filter(name => names.has(name));
};

const current = (element: HTMLElement) =>
	expect(element).toHaveAttribute("aria-current", "page");

export const PageNumbers: Story = {
	render: ControlledPageNumbers,
	play: async ({ canvas }) => {
		await expect(shownPages(canvas)).toEqual(
			[0, 1, 2, 3, 4, 11].map(pageIndex =>
				pageName(pageIndex),
			),
		);
		await current(button(canvas, pageName(2)));
		await expect(
			button(canvas, pageName(1)),
		).not.toHaveAttribute("aria-current");
		await expect(
			button(canvas, pageName(2)),
		).toHaveTextContent("3");
	},
};

export const PageNumbersInTheMiddle: Story = {
	args: { pageIndex: 5 },
	render: ControlledPageNumbers,
	play: async ({ canvas }) => {
		await expect(shownPages(canvas)).toEqual(
			[0, 4, 5, 6, 11].map(pageIndex =>
				pageName(pageIndex),
			),
		);
		await current(button(canvas, pageName(5)));
	},
};

export const PageNumbersNearTheEnd: Story = {
	args: { pageIndex: 10 },
	render: ControlledPageNumbers,
	play: async ({ canvas }) => {
		await expect(shownPages(canvas)).toEqual(
			[0, 7, 8, 9, 10, 11].map(pageIndex =>
				pageName(pageIndex),
			),
		);
		await current(button(canvas, pageName(10)));
	},
};

export const FewPages: Story = {
	args: { pageIndex: 1, pageCount: 5 },
	render: ControlledPageNumbers,
	play: async ({ canvas }) => {
		await expect(shownPages(canvas, 5)).toEqual(
			[0, 1, 2, 3, 4].map(pageIndex =>
				pageName(pageIndex, 5),
			),
		);
	},
};

export const PageNumbersKeyboard: Story = {
	tags: ["!dev", "!autodocs"],
	render: PageNumbersRow,
	play: async ({ canvas }) => {
		await userEvent.tab();
		await expect(
			button(canvas, PREVIOUS_LABEL),
		).toHaveFocus();

		await userEvent.tab();
		await expect(button(canvas, pageName(0))).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			0,
		);

		await userEvent.tab();
		await userEvent.tab();
		await expect(button(canvas, pageName(2))).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await userEvent.keyboard(" ");
		await expect(pageIndexChange).toHaveBeenCalledTimes(1);

		await userEvent.tab();
		await expect(button(canvas, pageName(3))).toHaveFocus();
		await userEvent.keyboard(" ");
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			3,
		);

		await userEvent.tab();
		await userEvent.tab();
		await expect(
			button(canvas, pageName(11)),
		).toHaveFocus();
	},
};

export const PageNumbersMouse: Story = {
	tags: ["!dev", "!autodocs"],
	render: PageNumbersRow,
	play: async ({ canvas }) => {
		await userEvent.click(button(canvas, pageName(11)));
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			11,
		);

		await userEvent.click(button(canvas, pageName(2)));
		await expect(pageIndexChange).toHaveBeenCalledTimes(1);
	},
};

export const PageNumbersTouch: Story = {
	tags: ["!dev", "!autodocs"],
	render: PageNumbersRow,
	play: async ({ canvas }) => {
		await userEvent.pointer({
			keys: "[TouchA]",
			target: button(canvas, pageName(4)),
		});
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			4,
		);
	},
};

const GO_TO_LABEL = STORY_COPY.pagination.goTo;

const GoToRow = (args: PaginationProps): ReactElement => (
	<Pagination.Root {...rootOf(args)}>
		<Pagination.Index />
		<Pagination.Controls>
			<Pagination.Previous render={PREVIOUS_BUTTON} />
			<Pagination.Next render={NEXT_BUTTON} />
		</Pagination.Controls>
		<Pagination.GoTo />
	</Pagination.Root>
);

const ControlledGoTo = (
	args: PaginationProps,
): ReactElement => {
	const [, updateArgs] = useArgs<PaginationProps>();

	return (
		<GoToRow
			{...args}
			onPageIndexChange={pageIndex => {
				args.onPageIndexChange(pageIndex);
				updateArgs({ pageIndex });
			}}
		/>
	);
};

const goToField = (canvas: Canvas) =>
	canvas.getByRole("textbox", { name: GO_TO_LABEL });

export const GoToPage: Story = {
	render: ControlledGoTo,
	play: async ({ canvas }) => {
		await expect(goToField(canvas)).toHaveValue("3");
	},
};

const selectsAll = (field: HTMLElement) =>
	expect(field).toSatisfy(
		element =>
			element instanceof HTMLInputElement &&
			element.selectionStart === 0 &&
			element.selectionEnd === element.value.length,
	);

export const GoToPageKeyboard: Story = {
	tags: ["!dev", "!autodocs"],
	render: GoToRow,
	play: async ({ canvas }) => {
		await userEvent.tab();
		await userEvent.tab();
		await userEvent.tab();
		const field = goToField(canvas);
		await expect(field).toHaveFocus();
		await selectsAll(field);

		await userEvent.keyboard("7{Enter}");
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			6,
		);
		await expect(field).toHaveFocus();
		await selectsAll(field);

		await userEvent.keyboard("99{Enter}");
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			11,
		);
		await expect(field).toHaveValue("12");

		await userEvent.keyboard("0{Enter}");
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			0,
		);
		await expect(field).toHaveValue("1");
		await expect(pageIndexChange).toHaveBeenCalledTimes(3);

		await userEvent.keyboard("{Backspace}{Enter}");
		await expect(field).toHaveValue("3");
		await userEvent.keyboard("3{Enter}");
		await expect(pageIndexChange).toHaveBeenCalledTimes(3);
	},
};

const formSubmit = fn<() => void>().mockName("onSubmit");

const GoToInAForm = (
	args: PaginationProps,
): ReactElement => (
	<form
		onSubmit={event => {
			event.preventDefault();
			formSubmit();
		}}>
		<GoToRow {...args} />
	</form>
);

export const GoToPageInAForm: Story = {
	tags: ["!dev", "!autodocs"],
	render: GoToInAForm,
	play: async ({ canvas }) => {
		await userEvent.click(goToField(canvas));
		await userEvent.keyboard("5{Enter}");
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			4,
		);
		await expect(formSubmit).not.toHaveBeenCalled();
	},
};

export const GoToPageMouse: Story = {
	tags: ["!dev", "!autodocs"],
	render: GoToRow,
	play: async ({ canvas }) => {
		const field = goToField(canvas);
		await userEvent.click(field);
		await selectsAll(field);
		await userEvent.keyboard("5");
		await expect(pageIndexChange).not.toHaveBeenCalled();

		await userEvent.click(
			canvas.getByText(THIRD_OF_TWELVE, {
				selector: "[role=status]",
			}),
		);
		await expect(field).not.toHaveFocus();
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			4,
		);
	},
};

export const GoToPageTouch: Story = {
	tags: ["!dev", "!autodocs"],
	render: GoToRow,
	play: async ({ canvas }) => {
		const field = goToField(canvas);
		await userEvent.pointer({
			keys: "[TouchA]",
			target: field,
		});
		await expect(field).toHaveFocus();
		await selectsAll(field);
		await userEvent.keyboard("8{Enter}");
		await expect(pageIndexChange).toHaveBeenLastCalledWith(
			7,
		);
	},
};
