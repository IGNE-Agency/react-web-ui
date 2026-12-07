/** One slot in a run of page buttons: a page, or an ellipsis standing for the pages left out on one side. */
export type PageRangeItem =
	| Readonly<{ kind: "page"; pageIndex: number }>
	| Readonly<{ kind: "ellipsis"; side: "start" | "end" }>;

/** How many pages a run shows around the current one and at each end. */
export type PageRangeOptions = Readonly<{
	/** The page on screen, counted from 0. */
	pageIndex: number;
	/** How many pages there are. */
	pageCount: number;
	/** How many pages show on each side of the current one. */
	siblings: number;
	/** How many pages show at each end. */
	boundaries: number;
}>;

const pagesFrom = (
	start: number,
	end: number,
): readonly PageRangeItem[] =>
	Array.from(
		{ length: Math.max(end - start + 1, 0) },
		(_, offset) => ({
			kind: "page",
			pageIndex: start + offset,
		}),
	);

/**
 * The slots of a run of page buttons: the first and last `boundaries` pages,
 * the current page with `siblings` on each side, and an ellipsis for each gap.
 * An ellipsis always stands for two or more pages, and the run keeps the same
 * number of slots wherever the current page is.
 *
 * @example
 * pageRange({ pageIndex: 5, pageCount: 12, siblings: 1, boundaries: 1 });
 * // -> pages 0, ellipsis, pages 4–6, ellipsis, page 11
 */
export const pageRange = ({
	pageIndex,
	pageCount,
	siblings,
	boundaries,
}: PageRangeOptions): readonly PageRangeItem[] => {
	const span = 2 * siblings + 1;
	const slots = 2 * boundaries + span + 2;
	if (pageCount <= slots) {
		return pagesFrom(0, pageCount - 1);
	}

	const lastIndex = pageCount - 1;
	const startGap = boundaries;
	const endGap = lastIndex - boundaries;
	const windowStart = Math.min(
		Math.max(pageIndex - siblings, startGap + 1),
		endGap - span,
	);
	const windowEnd = windowStart + span - 1;

	return [
		...pagesFrom(0, startGap - 1),
		windowStart === startGap + 1
			? { kind: "page", pageIndex: startGap }
			: { kind: "ellipsis", side: "start" },
		...pagesFrom(windowStart, windowEnd),
		windowEnd === endGap - 1
			? { kind: "page", pageIndex: endGap }
			: { kind: "ellipsis", side: "end" },
		...pagesFrom(endGap + 1, lastIndex),
	];
};

/**
 * The page a typed page number goes to, counted from 0: rounded and held
 * between the first and the last page. Nothing typed stays on `pageIndex`.
 *
 * @example
 * pageFromEntry(99, 2, 12); // -> 11
 * pageFromEntry(null, 2, 12); // -> 2
 */
export const pageFromEntry = (
	entry: number | null,
	pageIndex: number,
	pageCount: number,
): number =>
	entry === null || Number.isNaN(entry)
		? pageIndex
		: Math.min(
				Math.max(Math.round(entry), 1),
				Math.max(pageCount, 1),
			) - 1;
