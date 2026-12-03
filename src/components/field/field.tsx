import { Field as BaseField } from "@base-ui/react/field";
import { useRender } from "@base-ui/react/use-render";
import { clsx } from "clsx";
import {
	type ComponentProps,
	type Context,
	createContext,
	type ReactElement,
	type ReactNode,
	useContext,
	useId,
} from "react";
import { normalizeFieldErrors } from "../../lib/forms/errors.ts";
import type { BusyPhase } from "../../lib/hooks/use-busy-phase.ts";
import { useCopy } from "../copy-provider/index.ts";
import { ErrorText } from "../error-text/index.ts";
import {
	FieldRowContext,
	useFieldGroupLineIds,
} from "./field-group-context.ts";
import type { Requiredness } from "./field-state.ts";
import { PendingSpokenContext } from "./pending-spoken.ts";
import { RequiredSpokenContext } from "./required-spoken.ts";
import style from "./field.module.scss";

/**
 * The props every field takes, on every tier: the primitive's root, the
 * `<Control>Field` prefab and the `TSF<Control>Field` connector.
 */
export type FieldProps = Readonly<{
	/** The field's name, shown outside the control, never inside it. */
	label: string;
	/** Help shown under the control, before any error. */
	description?: ReactNode;
	/** Errors in any shape `normalizeFieldErrors` accepts. Any line makes the field invalid. */
	errors?: unknown;
	/** What the label asserts. Left out, it shows neither mark. */
	requiredness?: Requiredness;
	/** The value differs from the one the form started with. */
	dirty?: boolean;
	/** The user has left the control at least once. */
	touched?: boolean;
	/** Background work, such as an async validator, is in flight. */
	pending?: boolean;
}>;

/**
 * What a field calls once focus has left it, such as a form library's blur
 * handler. Every `<Control>Field` and its connector take this one type.
 */
export type FieldBlurHandler = () => void;

const isEmpty = (children: ReactNode): boolean =>
	children === undefined ||
	children === null ||
	children === false ||
	children === "";

const RequirednessContext: Context<
	Requiredness | undefined
> = createContext<Requiredness | undefined>(undefined);

/** What a requiredness part asserts: its own `requiredness`, or the field's it sits in. */
export type RequiredMarkProps = Readonly<{
	/** What the label asserts. Left out, it reads the `requiredness` of the field it sits in. */
	requiredness?: Requiredness;
}>;

/**
 * The mark a label carries when its field is required. The control's own
 * `required` tells assistive tech; in a group whose control cannot, the mark
 * says the `CopyProvider`'s `required` itself.
 *
 * @example
 * <Field.Label>Email <Field.RequiredMark /></Field.Label>
 */
const RequiredMark = ({
	requiredness,
}: RequiredMarkProps): ReactNode => {
	const fieldRequiredness = useContext(RequirednessContext);
	const spoken = useContext(RequiredSpokenContext);
	const { required } = useCopy();
	if ((requiredness ?? fieldRequiredness) !== "required") {
		return null;
	}
	return (
		<>
			<span className={style.required} aria-hidden="true" />
			{spoken ? (
				<span className={style.spoken}>{required}</span>
			) : null}
		</>
	);
};

/**
 * The suffix a label trails: the required mark, or the optional word.
 *
 * @example
 * <Field.Label>Notes <Field.Requiredness /></Field.Label>
 */
const FieldRequiredness = ({
	requiredness,
}: RequiredMarkProps): ReactNode => {
	const fieldRequiredness = useContext(RequirednessContext);
	const { optional } = useCopy();
	const asserted = requiredness ?? fieldRequiredness;
	return asserted === "optional" ? (
		<span className={style.optional}>{optional}</span>
	) : (
		<RequiredMark requiredness={asserted} />
	);
};

/**
 * The optional word of a label beside its control, on a row of its own under
 * the label's text. Renders nothing unless the field is optional.
 *
 * @example
 * <Checkbox.Label>
 * 	<Checkbox.Control>…</Checkbox.Control>
 * 	<Field.InlineLabelText>Send me a copy <Field.RequiredMark /></Field.InlineLabelText>
 * 	<Field.InlineOptional />
 * </Checkbox.Label>
 */
const InlineOptional = ({
	requiredness,
}: RequiredMarkProps): ReactNode => {
	const fieldRequiredness = useContext(RequirednessContext);
	const { optional } = useCopy();
	return (requiredness ?? fieldRequiredness) ===
		"optional" ? (
		<span
			data-optional-suffix=""
			className={clsx(
				style.optional,
				style.inlineOptional,
			)}>
			{optional}
		</span>
	) : null;
};

export type InlineLabelTextProps = ComponentProps<"span">;

/**
 * The text of a label beside its control, such as a lone checkbox's.
 *
 * @example
 * <Checkbox.Label>
 * 	<Checkbox.Control><Checkbox.Indicator><CheckIcon /></Checkbox.Indicator></Checkbox.Control>
 * 	<Field.InlineLabelText>I agree to the terms <Field.RequiredMark /></Field.InlineLabelText>
 * </Checkbox.Label>
 */
const InlineLabelText = ({
	className,
	...props
}: InlineLabelTextProps): ReactNode => (
	<span
		className={clsx(style.inlineText, className)}
		{...props}
	/>
);

export type FieldRootProps = BaseField.Root.Props &
	Readonly<{
		/** Applied to the field frame. */
		className?: string;
		/** What the field asserts about being required, which the requiredness parts inside it read. */
		requiredness?: Requiredness;
		/** How long the field's own wait has lasted. Past `fresh`, the frame's status region announces it. */
		phase?: BusyPhase;
	}>;

/** The frame's polite status region, which says the field's wait while it shows and is empty otherwise. */
const PendingStatus = ({
	phase,
}: Readonly<{ phase: BusyPhase }>): ReactNode => {
	const spoken = useContext(PendingSpokenContext);
	const copy = useCopy();
	return (
		<span
			role="status"
			aria-live="polite"
			className={style.spoken}>
			{phase === "fresh"
				? null
				: (spoken ?? copy.field.checking)}
		</span>
	);
};

/**
 * The field frame: label, control, description and error stacked full width.
 * In a field group's row its parts share the row's tracks with its neighbours.
 * Its status region announces the wait `phase` reports, once it shows.
 *
 * @example
 * <Field.Root name="email" invalid={invalid}>…</Field.Root>
 */
const FieldRoot = ({
	className,
	requiredness,
	phase = "fresh",
	children,
	...props
}: FieldRootProps): ReactNode => {
	const inRow = useContext(FieldRowContext);
	return (
		<BaseField.Root
			className={clsx(style.field, className)}
			data-field-group-member={inRow ? "" : undefined}
			{...props}>
			<FieldRowContext value={false}>
				<RequirednessContext value={requiredness}>
					<PendingSpokenContext value={undefined}>
						{children}
					</PendingSpokenContext>
					<PendingStatus phase={phase} />
				</RequirednessContext>
			</FieldRowContext>
		</BaseField.Root>
	);
};

export type FieldLabelProps = Omit<
	BaseField.Label.Props,
	"className"
> &
	Readonly<{
		/** Applied to the label. */
		className?: string;
	}>;

/**
 * The label above a control. Renders nothing without children.
 *
 * @example
 * <Field.Label>Notes <Field.Requiredness /></Field.Label>
 */
const FieldLabel = ({
	children,
	className,
	...props
}: FieldLabelProps): ReactNode =>
	isEmpty(children) ? null : (
		<BaseField.Label
			className={clsx(style.label, className)}
			{...props}>
			{children}
		</BaseField.Label>
	);

export type FieldCaptionProps = ComponentProps<"p">;

/**
 * A caption styled like a field label, which names nothing: a paragraph, with
 * no `for` and no `aria-labelledby` of its own. Use it for standing text above
 * a control that already carries its own name. To name something, use `Label`.
 *
 * @example
 * <Field.Caption>Theme <Field.Requiredness requiredness="optional" /></Field.Caption>
 */
const FieldCaption = ({
	children,
	className,
	...props
}: FieldCaptionProps): ReactNode =>
	isEmpty(children) ? null : (
		<p className={clsx(style.label, className)} {...props}>
			{children}
		</p>
	);

export type FieldDescriptionProps =
	BaseField.Description.Props;

/**
 * The help under a control. Renders nothing without children.
 *
 * @example
 * <Field.Description>We only use it to send the receipt.</Field.Description>
 */
const FieldDescription = ({
	children,
	className,
	...props
}: FieldDescriptionProps): ReactNode =>
	isEmpty(children) ? null : (
		<BaseField.Description
			className={clsx(style.description, className)}
			{...props}>
			{children}
		</BaseField.Description>
	);

const Unrendered = (): null => null;

export type FieldErrorProps = Omit<
	BaseField.Error.Props,
	"match" | "render" | "children"
> &
	Readonly<{
		/** Errors in any shape `normalizeFieldErrors` accepts. */
		children?: unknown;
	}>;

/**
 * The one error part every control renders, after the description. Normalises
 * its errors to lines with `normalizeFieldErrors` and renders nothing when
 * there are none. It is the only live region for the field's validity, so a
 * control must not announce the same message a second time. In a field group that collects
 * the field, the group's error shows the lines instead, and the control is
 * described by them.
 *
 * @example
 * <Field.Error>{errors}</Field.Error>
 */
const FieldError = ({
	children: errors,
	...props
}: FieldErrorProps): ReactNode => {
	const groupLineIds = useFieldGroupLineIds();
	if (groupLineIds !== undefined) {
		return groupLineIds.map(lineId => (
			<BaseField.Error
				key={lineId}
				match
				id={lineId}
				render={<Unrendered />}
			/>
		));
	}
	const messages = normalizeFieldErrors(errors);
	return messages.length === 0 ? null : (
		<BaseField.Error
			match
			{...props}
			render={renderProps => (
				<ErrorText
					el="span"
					role="alert"
					{...renderProps}
					className={clsx(
						style.error,
						renderProps.className,
					)}>
					{messages}
				</ErrorText>
			)}
		/>
	);
};

export type FieldPendingProps =
	useRender.ComponentProps<"span">;

/**
 * The box beside the control that a field's wait shows in, holding what it is
 * given, such as a spinner. The control decides when it is mounted, once the
 * wait is worth showing. It is decoration: the frame's status region says the
 * wait, from the `phase` its `Root` is given.
 *
 * @example
 * {phase !== "fresh" && <Field.Pending><Spinner size={1} /></Field.Pending>}
 */
const FieldPending = ({
	className,
	render,
	ref,
	...props
}: FieldPendingProps): ReactElement =>
	useRender({
		defaultTagName: "span",
		render,
		ref,
		props: {
			...props,
			className: clsx(style.pending, className),
		},
	});

export type FieldLabelRowProps =
	useRender.ComponentProps<"div">;

/**
 * A row holding a field's label and what sits beside it, such as a link or a
 * counter, in place of the bare label.
 *
 * @example
 * <Field.LabelRow>
 * 	<TextInput.Label>Password</TextInput.Label>
 * 	<Link href="/reset">Forgot password?</Link>
 * </Field.LabelRow>
 */
const FieldLabelRow = ({
	className,
	render,
	ref,
	...props
}: FieldLabelRowProps): ReactElement =>
	useRender({
		render,
		ref,
		props: {
			...props,
			className: clsx(style.labelRow, className),
		},
	});

/** Stable ids for the parts of one field. */
export type FieldIds = Readonly<{
	labelId: string;
	descriptionId: string;
	errorId: string;
	/** A stable id and name for the control. */
	controlId: string;
	/** The control's `aria-describedby`: the description and the error that are shown, or the field's lines in a field group that collects it. */
	describedBy: (
		hasDescription: boolean,
		invalid: boolean,
	) => string | undefined;
}>;

/**
 * Stable ids for a field's label, description and error, for controls that
 * wire `aria-labelledby` and `aria-describedby` themselves.
 *
 * @example
 * const { labelId, errorId } = Field.useIds();
 */
const useFieldIds = (): FieldIds => {
	const id = useId();
	const groupLineIds = useFieldGroupLineIds();
	const descriptionId = `${id}description`;
	const errorId = `${id}error`;
	return {
		labelId: `${id}label`,
		descriptionId,
		errorId,
		controlId: `${id}control`,
		describedBy: (hasDescription, invalid) =>
			[
				hasDescription ? descriptionId : "",
				...(groupLineIds ?? [invalid ? errorId : ""]),
			]
				.filter(part => part !== "")
				.join(" ") || undefined,
	};
};

/** The parts of a field. */
export type FieldParts = Readonly<{
	Root: typeof FieldRoot;
	Label: typeof FieldLabel;
	LabelRow: typeof FieldLabelRow;
	Caption: typeof FieldCaption;
	Control: typeof BaseField.Control;
	Description: typeof FieldDescription;
	Error: typeof FieldError;
	Pending: typeof FieldPending;
	Item: typeof BaseField.Item;
	Validity: typeof BaseField.Validity;
	Requiredness: typeof FieldRequiredness;
	RequiredMark: typeof RequiredMark;
	InlineLabelText: typeof InlineLabelText;
	InlineOptional: typeof InlineOptional;
	useIds: typeof useFieldIds;
}>;

/**
 * The field frame and its parts, over base-ui's `Field`. A control's primitive
 * renders inside `Root` and names itself through `Label`; `Description` comes
 * before `Error`, the only live region for the field's validity.
 *
 * @example
 * <Field.Root name="email" invalid={invalid} requiredness="required">
 * 	<Field.Label>Email <Field.Requiredness /></Field.Label>
 * 	<Field.Control />
 * 	<Field.Description>We send the receipt here.</Field.Description>
 * 	<Field.Error>{errors}</Field.Error>
 * </Field.Root>
 */
export const Field: FieldParts = {
	Root: FieldRoot,
	Label: FieldLabel,
	LabelRow: FieldLabelRow,
	Caption: FieldCaption,
	Control: BaseField.Control,
	Description: FieldDescription,
	Error: FieldError,
	Pending: FieldPending,
	Item: BaseField.Item,
	Validity: BaseField.Validity,
	Requiredness: FieldRequiredness,
	RequiredMark,
	InlineLabelText,
	InlineOptional,
	useIds: useFieldIds,
};
