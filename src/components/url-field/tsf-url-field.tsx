import type { ReactNode } from "react";
import {
	connectTextPreset,
	type TSFTextPresetProps,
} from "../text-field/index.ts";
import {
	UrlField,
	type UrlFieldExtraProps,
} from "./url-field.tsx";

export type TSFUrlFieldProps =
	TSFTextPresetProps<UrlFieldExtraProps>;

/**
 * `UrlField` connected to the TanStack Form field it renders in. Registered as
 * `field.UrlField`.
 *
 * @example
 * <form.AppField name="website">
 * 	{field => <field.UrlField label="Website" />}
 * </form.AppField>
 */
export const TSFUrlField: (
	props: TSFUrlFieldProps,
) => ReactNode =
	connectTextPreset<UrlFieldExtraProps>(UrlField);
