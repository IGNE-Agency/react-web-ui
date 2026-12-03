import { Field as BaseField } from "@base-ui/react/field";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import { Field } from "../field/index.ts";
import { useTextInputContext } from "../text-field/text-input-context.ts";
import textInputStyle from "../text-field/text-field.module.scss";
import {
	type LineLimits,
	lineLimits,
} from "../../lib/line-limits.ts";
import { useAutosize } from "./use-autosize.ts";
import style from "./textarea-field.module.scss";

export type TextareaProps = Omit<
	BaseField.Control.Props,
	| "value"
	| "defaultValue"
	| "onValueChange"
	| "render"
	| "placeholder"
> &
	LineLimits;

/**
 * The bare `<textarea>` for a `TextInput.Group`, growing with its content
 * between `minLines` and `maxLines`.
 *
 * @example
 * <TextInput.Group><Textarea minLines={4} maxLines={12} /></TextInput.Group>
 */
export const Textarea = ({
	minLines,
	maxLines,
	className,
	...props
}: TextareaProps): ReactNode => {
	const { value, setValue, state, setControl } =
		useTextInputContext();
	const fit = useAutosize();
	return (
		<Field.Control
			render={
				<textarea
					ref={element => {
						setControl(element);
						return fit(element);
					}}
					style={lineLimits({ minLines, maxLines })}
				/>
			}
			value={value}
			onValueChange={setValue}
			disabled={state.disabled}
			readOnly={state.readonly}
			required={state.requiredness === "required"}
			className={clsx(
				textInputStyle.control,
				style.textarea,
				className,
			)}
			{...props}
		/>
	);
};
