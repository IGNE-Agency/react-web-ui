import {
	revalidateLogic,
	type ValidationLogicFn,
} from "@tanstack/react-form";
import type { ReactNode } from "react";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Form } from "../src/components/form/index.ts";
import { useAppForm } from "../src/lib/storybook/app-form.tsx";

const NAME_LABEL = "Name";
const SUBMIT_LABEL = "Save";
const TOO_SHORT = "Use at least three letters";

const NameForm = ({
	validationLogic,
}: Readonly<{
	validationLogic?: ValidationLogicFn;
}>): ReactNode => {
	const form = useAppForm({
		defaultValues: { name: "" },
		...(validationLogic === undefined
			? {}
			: { validationLogic }),
		validators: {
			onDynamic: ({ value }) =>
				value.name.length < 3
					? { fields: { name: TOO_SHORT } }
					: undefined,
		},
	});

	return (
		<Form.Root form={form}>
			<form.Field name="name">
				{field => (
					<>
						<input
							aria-label={NAME_LABEL}
							value={field.state.value}
							onChange={event =>
								field.handleChange(event.target.value)
							}
						/>
						<output>
							{field.state.meta.errors.join(", ")}
						</output>
					</>
				)}
			</form.Field>
			<button type="submit">{SUBMIT_LABEL}</button>
		</Form.Root>
	);
};

const nameInput = () =>
	page.getByRole("textbox", { name: NAME_LABEL });

const tooShort = () => page.getByText(TOO_SHORT);

describe("createAppForm", () => {
	test("runs a form's onDynamic validator on submit, then on every change", async () => {
		await render(<NameForm />);

		await nameInput().fill("A");
		await expect.element(nameInput()).toHaveValue("A");
		await expect
			.element(tooShort())
			.not.toBeInTheDocument();

		await page
			.getByRole("button", { name: SUBMIT_LABEL })
			.click();
		await expect.element(tooShort()).toBeVisible();

		await nameInput().fill("Ada");
		await expect
			.element(tooShort())
			.not.toBeInTheDocument();

		await nameInput().fill("Ad");
		await expect.element(tooShort()).toBeVisible();
	});

	test("lets a form's own validationLogic override the default", async () => {
		await render(
			<NameForm
				validationLogic={revalidateLogic({
					mode: "change",
				})}
			/>,
		);

		await nameInput().fill("A");

		await expect.element(tooShort()).toBeVisible();
	});
});
