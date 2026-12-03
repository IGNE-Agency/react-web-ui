/** How tall a multi-line input is, in lines of its own text. */
export type LineLimits = Readonly<{
	/**
	 * Lines it starts at and never shrinks below. Two is the floor that tells a
	 * multi-line input apart from a single-line field. @default 3
	 */
	minLines?: number;
	/** Lines it grows to before it scrolls instead. Unlimited when left out. */
	maxLines?: number;
}>;

/** The block-size bounds `lineLimits` returns, for an element's `style`. */
export type LineBounds = Readonly<{
	minBlockSize: string;
	maxBlockSize: string | undefined;
}>;

const FLOOR = 2;
const DEFAULT_LINES = 3;

/**
 * The block-size bounds of a multi-line input's content box, in lines: it
 * starts at `minLines`, at least two, and grows to `maxLines`.
 *
 * @example
 * <textarea style={lineLimits({ minLines: 4, maxLines: 12 })} />
 */
export const lineLimits = ({
	minLines = DEFAULT_LINES,
	maxLines,
}: LineLimits): LineBounds => {
	const min = Math.max(minLines, FLOOR);
	return {
		minBlockSize: `calc(${min} * 1lh)`,
		maxBlockSize:
			maxLines === undefined
				? undefined
				: `calc(${Math.max(maxLines, min)} * 1lh)`,
	};
};
