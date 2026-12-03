import {
	createFormHook,
	revalidateLogic,
	type ValidationLogicFn,
} from "@tanstack/react-form";
import type { ReactNode } from "react";
import type { LeaveGuardPolicy } from "../unsaved-changes/policy.ts";
import { recordAppLeaveGuard } from "./app-defaults.ts";
import { fieldContext, formContext } from "./context.tsx";
import { focusFirstInvalidField } from "./failed-submit.tsx";

type Connector = Readonly<{
	bivarianceHack(props: object): ReactNode;
}>["bivarianceHack"];

/** The connectors a form hook renders through `form.AppField`, by the name a field reaches each under. */
export type AppFieldComponents = Readonly<
	Record<string, Connector>
>;

/** The connectors that read a whole form rather than one field, such as `TSFFieldGroup`, by the name a form reaches each under. */
export type AppFormComponents = Readonly<
	Record<string, Connector>
>;

/** A form hook's form components when it registers none. */
export type NoFormComponents = Readonly<
	Record<string, never>
>;

type AppFormHook<
	TFields extends AppFieldComponents,
	TForms extends AppFormComponents,
> = ReturnType<typeof createFormHook<TFields, TForms>>;

/** The form hook `createAppForm` builds, with the form and field-group helpers bound to it. */
export type AppForm<
	TFields extends AppFieldComponents,
	TForms extends AppFormComponents = NoFormComponents,
> = Readonly<
	Pick<
		AppFormHook<TFields, TForms>,
		"useAppForm" | "withForm" | "withFieldGroup"
	>
>;

/**
 * What every form an app's form hook makes starts from, unless the form or its
 * `Form.Root` says otherwise.
 *
 * @example
 * const defaults: AppFormDefaults = { leaveGuard: never };
 */
export type AppFormDefaults = Readonly<{
	/** When a form's validators run. Defaults to `revalidateLogic()`. */
	validationLogic?: ValidationLogicFn;
	/** When a form reports unsaved changes to the page's leave guards. Defaults to `whenDirty`. */
	leaveGuard?: LeaveGuardPolicy;
}>;

/** `createAppForm`, with or without form components and app-wide defaults. */
export type CreateAppForm = {
	<TFields extends AppFieldComponents>(
		fieldComponents: TFields,
	): AppForm<TFields>;
	<
		TFields extends AppFieldComponents,
		TForms extends AppFormComponents,
	>(
		fieldComponents: TFields,
		formComponents: TForms,
	): AppForm<TFields, TForms>;
	<
		TFields extends AppFieldComponents,
		TForms extends AppFormComponents,
	>(
		fieldComponents: TFields,
		formComponents: TForms,
		defaults: AppFormDefaults,
	): AppForm<TFields, TForms>;
};

const noFormComponents: NoFormComponents = {};

const noDefaults: AppFormDefaults = {};

/**
 * A form hook over the given connectors and defaults, whose failed submit
 * focuses the first invalid control of the `Form.Root` the form renders in.
 *
 * @example
 * const { useAppForm } = buildAppForm({ TextField: TSFTextField }, {}, {});
 */
const buildAppForm = <
	TFields extends AppFieldComponents,
	TForms extends AppFormComponents,
>(
	fieldComponents: TFields,
	formComponents: TForms,
	defaults: AppFormDefaults,
): AppForm<TFields, TForms> => {
	const hook = createFormHook<TFields, TForms>({
		fieldContext,
		formContext,
		fieldComponents,
		formComponents,
	});
	const validationLogic =
		defaults.validationLogic ?? revalidateLogic();
	return {
		useAppForm: options => {
			const form = hook.useAppForm({
				...options,
				validationLogic:
					options.validationLogic ?? validationLogic,
				onSubmitInvalid: props => {
					options.onSubmitInvalid?.(props);
					focusFirstInvalidField(props.formApi);
				},
			});
			recordAppLeaveGuard(form, defaults.leaveGuard);
			return form;
		},
		withForm: hook.withForm,
		withFieldGroup: hook.withFieldGroup,
	};
};

/**
 * The app's form hook, with only the connectors it registers. A form reaches each
 * field connector through `form.AppField` under its key, and each form component,
 * such as `TSFFieldGroup`, as `form.<key>`. A failed submit focuses the first
 * invalid control of the `Form.Root` the form renders in. `defaults` sets the
 * app's `validationLogic` and `leaveGuard`; a form's own options and its
 * `Form.Root` override them.
 *
 * @example
 * export const { useAppForm, withForm, withFieldGroup } = createAppForm(
 * 	{ TextField: TSFTextField, SelectField: TSFSelectField },
 * 	{ FieldGroup: TSFFieldGroup },
 * 	{ leaveGuard: never },
 * );
 */
export const createAppForm: CreateAppForm = <
	TFields extends AppFieldComponents,
	TForms extends AppFormComponents,
>(
	fieldComponents: TFields,
	formComponents?: TForms,
	defaults: AppFormDefaults = noDefaults,
) =>
	formComponents === undefined
		? buildAppForm(
				fieldComponents,
				noFormComponents,
				defaults,
			)
		: buildAppForm(
				fieldComponents,
				formComponents,
				defaults,
			);
