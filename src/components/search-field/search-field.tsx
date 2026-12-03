import type { ReactNode } from "react";
import {
	TextField,
	type TextFieldBaseProps,
	type TextPresetProps,
} from "../text-field/index.ts";

/** What a search field takes beside the preset props. */
export type SearchFieldExtraProps = Pick<
	TextFieldBaseProps,
	"labelHidden" | "icon"
>;

export type SearchFieldProps = TextPresetProps &
	SearchFieldExtraProps;

/**
 * A search box: a `TextField` with an optional leading glyph and the clear
 * button. `labelHidden` keeps the label for screen readers, where it names what
 * the search looks through; where that isn't clear from the page, show the
 * label or a description instead.
 *
 * @example
 * <SearchField label="Search clients by name" labelHidden icon={<SearchIcon />} value={search} onValueChange={setSearch} />
 */
export const SearchField = ({
	enterKeyHint = "search",
	...props
}: SearchFieldProps): ReactNode => (
	<TextField
		{...props}
		enterKeyHint={enterKeyHint}
		type="search"
		clearable
		autoComplete="off"
		spellCheck={false}
	/>
);
