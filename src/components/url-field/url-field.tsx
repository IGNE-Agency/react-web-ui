import type { ReactNode } from "react";
import {
	TextField,
	type TextFieldBaseProps,
	type TextFieldClearProps,
	type TextPresetProps,
} from "../text-field/index.ts";

/** What a URL field takes beside the preset props: its leading icon, and the clear button. */
export type UrlFieldExtraProps = Pick<
	TextFieldBaseProps,
	"icon"
> &
	TextFieldClearProps;

export type UrlFieldProps = TextPresetProps &
	UrlFieldExtraProps;

/**
 * A web address field, with the keyboard that carries `/` and `.com`, and the
 * platform's own address autofill.
 *
 * @example
 * <UrlField label="Website" icon={<LinkIcon />} value={website} onValueChange={setWebsite} />
 */
export const UrlField = ({
	enterKeyHint = "next",
	...props
}: UrlFieldProps): ReactNode => (
	<TextField
		{...props}
		enterKeyHint={enterKeyHint}
		type="url"
		inputMode="url"
		autoComplete="url"
		autoCapitalize="none"
		spellCheck={false}
	/>
);
