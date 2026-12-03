import { useRender } from "@base-ui/react/use-render";
import {
	type AnyFormApi,
	useStore,
} from "@tanstack/react-form";
import { clsx } from "clsx";
import {
	type ComponentPropsWithRef,
	type ReactElement,
	type ReactNode,
	type Ref,
	type RefCallback,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { appLeaveGuard } from "../../lib/forms/app-defaults.ts";
import {
	formContext,
	useFormContext,
} from "../../lib/forms/context.tsx";
import { normalizeFieldErrors } from "../../lib/forms/errors.ts";
import {
	type LeaveGuardPolicy,
	whenDirty,
} from "../../lib/unsaved-changes/policy.ts";
import { useReportUnsavedChanges } from "../../lib/unsaved-changes/registry.ts";
import {
	Button,
	type ButtonProps,
} from "../button/index.ts";
import {
	createErrorCascade,
	ErrorCascadeProvider,
} from "../error-text/error-cascade.ts";
import { ErrorText } from "../error-text/index.ts";
import { Spinner } from "../spinner/index.ts";
import {
	FormDisabledProvider,
	FormStatusProvider,
	FormSubmitProvider,
	useFormDisabled,
	useFormStatus,
	useFormSubmitRef,
} from "./form-context.ts";
import { useFormLock } from "./form-lock.ts";
import style from "./form.module.scss";

export type FormRootProps = Omit<
	ComponentPropsWithRef<"form">,
	"onSubmit" | "children"
> &
	Readonly<{
		/** The form instance, from `useAppForm`. */
		form: AnyFormApi;
		/** Work the form waits on besides its own submit, such as a mutation it started. */
		busy?: boolean;
		/** When the form reports unsaved changes to the page's leave guards, decided from its live state. Defaults to the app's `leaveGuard` from `createAppForm`, else `whenDirty`. */
		leaveGuard?: LeaveGuardPolicy;
		children: ReactNode;
	}>;

/**
 * The `<form>`: it submits through the form instance and disables its fields
 * while busy. A form named by `aria-label` or `aria-labelledby` holds focus
 * meanwhile. Afterwards focus goes to the first invalid control when a form
 * from `createAppForm`'s hook fails a submit, else back where it was. It
 * reports unsaved changes to the page's leave guards while `leaveGuard` holds.
 *
 * @example
 * <Form.Root form={form} aria-label="Invoice">…</Form.Root>
 */
const FormRoot = ({
	form,
	busy = false,
	leaveGuard,
	children,
	...props
}: FormRootProps): ReactNode => {
	const submitting = useStore(
		form.store,
		state => state.isSubmitting,
	);
	const guarded = useStore(
		form.store,
		leaveGuard ?? appLeaveGuard(form) ?? whenDirty,
	);
	useReportUnsavedChanges(guarded);
	const { locked, fieldsRef, submitRef } = useFormLock(
		form,
		busy || submitting,
	);
	const [cascade] = useState(() => createErrorCascade());
	const [status, setStatus] = useState<HTMLElement | null>(
		null,
	);

	return (
		<formContext.Provider value={form}>
			<form
				noValidate
				aria-busy={locked || undefined}
				{...props}
				className={clsx(style.form, props.className)}
				onSubmit={event => {
					event.preventDefault();
					void form.handleSubmit();
				}}>
				<fieldset
					ref={fieldsRef}
					disabled={locked}
					className={style.fieldset}>
					<FormDisabledProvider value={locked}>
						<FormStatusProvider value={status}>
							<FormSubmitProvider value={submitRef}>
								<ErrorCascadeProvider value={cascade}>
									{children}
								</ErrorCascadeProvider>
							</FormSubmitProvider>
						</FormStatusProvider>
					</FormDisabledProvider>
				</fieldset>
				<span
					ref={setStatus}
					role="status"
					className={style.status}
				/>
			</form>
		</formContext.Provider>
	);
};

export type FormErrorsProps = Readonly<{
	className?: string;
}>;

/**
 * The errors that belong to the form rather than to one of its fields, such
 * as a refusal `onSubmitAsync` returns. Renders nothing when there are none.
 *
 * @example
 * <Form.Errors />
 */
const FormErrors = ({
	className,
}: FormErrorsProps): ReactNode => {
	const form = useFormContext();
	const errors = useStore(
		form.store,
		state => state.errors,
	);
	return (
		<ErrorText role="alert" className={className}>
			{normalizeFieldErrors(errors)}
		</ErrorText>
	);
};

export type FormPendingProps =
	useRender.ComponentProps<"span">;

/**
 * What the form shows while it is busy, such as a spinner. It is decoration;
 * `Form.Submit` announces the wait.
 *
 * @example
 * <Form.Pending render={<Spinner size={1} />} />
 */
const FormPending = ({
	render,
	ref,
	...props
}: FormPendingProps): ReactElement | null =>
	useRender({
		defaultTagName: "span",
		render,
		ref,
		enabled: useFormDisabled(),
		props,
	});

const setRef = <T,>(
	ref: Ref<T> | undefined,
	element: T,
): (() => void) => {
	if (typeof ref === "function") {
		const cleanup = ref(element);
		return typeof cleanup === "function"
			? cleanup
			: () => ref(null);
	}
	if (ref === null || ref === undefined) {
		return () => undefined;
	}
	ref.current = element;
	return () => {
		ref.current = null;
	};
};

/**
 * One ref callback that sets both refs, and clears both on cleanup.
 *
 * @example
 * <button ref={bothRefs(ref, submitRef)} />
 */
const bothRefs =
	<T,>(
		first: Ref<T> | undefined,
		second: RefCallback<T>,
	): RefCallback<T> =>
	element => {
		const cleanups = [
			setRef(first, element),
			setRef(second, element),
		];
		return () => {
			for (const cleanup of cleanups) {
				cleanup();
			}
		};
	};

export type FormSubmitProps = Omit<ButtonProps, "type"> &
	Readonly<{
		/** What the wait is announced as, such as "Saving". */
		busyLabel: string;
	}>;

/**
 * The form's submit button. While the form is busy it is disabled, shows a
 * spinner in place of its icon, and is announced as `busyLabel`.
 *
 * @example
 * <Form.Submit busyLabel="Saving">Save</Form.Submit>
 */
const FormSubmit = ({
	busyLabel,
	variant = "primary",
	icon,
	ref,
	children,
	...props
}: FormSubmitProps): ReactNode => {
	const busy = useFormDisabled();
	const status = useFormStatus();
	const submitRef = useFormSubmitRef();

	return (
		<>
			<Button
				{...props}
				ref={bothRefs(ref, submitRef)}
				type="submit"
				variant={variant}
				icon={busy ? <Spinner size={1} /> : icon}
				aria-busy={busy || undefined}>
				{children}
			</Button>
			{busy && status !== null
				? createPortal(busyLabel, status)
				: null}
		</>
	);
};

/** The parts of a form. */
export type FormParts = Readonly<{
	Root: typeof FormRoot;
	Errors: typeof FormErrors;
	Pending: typeof FormPending;
	Submit: typeof FormSubmit;
}>;

/**
 * A form over a TanStack Form instance: `Root` is the `<form>`, `Errors` its
 * form-level errors, `Submit` its submit button and `Pending` what shows while
 * it waits.
 *
 * @example
 * <Form.Root form={form}>
 * 	<form.AppField name="email">{field => <field.EmailField label="Email" />}</form.AppField>
 * 	<Form.Errors />
 * 	<Form.Submit busyLabel="Signing in">Sign in</Form.Submit>
 * </Form.Root>
 */
export const Form: FormParts = {
	Root: FormRoot,
	Errors: FormErrors,
	Pending: FormPending,
	Submit: FormSubmit,
};
