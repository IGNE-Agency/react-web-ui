import { describe, expect, test } from "vitest";
import {
	type PageRangeItem,
	pageFromEntry,
	pageRange,
} from "../src/components/pagination/page-range.ts";

const slots = (
	pageIndex: number,
	pageCount: number,
	siblings = 1,
	boundaries = 1,
) =>
	pageRange({
		pageIndex,
		pageCount,
		siblings,
		boundaries,
	}).map((item: PageRangeItem) =>
		item.kind === "page" ? item.pageIndex : "…",
	);

describe("pageRange", () => {
	test("shows every page when they all fit", () => {
		expect(slots(0, 7)).toEqual([0, 1, 2, 3, 4, 5, 6]);
	});

	test("has nothing to show without pages", () => {
		expect(slots(0, 0)).toEqual([]);
	});

	test("folds the end when the current page is near the start", () => {
		expect(slots(2, 12)).toEqual([0, 1, 2, 3, 4, "…", 11]);
	});

	test("folds both sides when the current page is in the middle", () => {
		expect(slots(5, 12)).toEqual([
			0,
			"…",
			4,
			5,
			6,
			"…",
			11,
		]);
	});

	test("folds the start when the current page is near the end", () => {
		expect(slots(10, 12)).toEqual([
			0,
			"…",
			7,
			8,
			9,
			10,
			11,
		]);
	});

	test("shows a lone hidden page instead of an ellipsis", () => {
		expect(slots(4, 12)).toEqual([
			0,
			"…",
			3,
			4,
			5,
			"…",
			11,
		]);
		expect(slots(3, 12)).toEqual([0, 1, 2, 3, 4, "…", 11]);
	});

	test("keeps the same number of slots wherever the current page is", () => {
		const lengths = Array.from(
			{ length: 30 },
			(_, pageIndex) => slots(pageIndex, 30).length,
		);
		expect(new Set(lengths)).toEqual(new Set([7]));
	});

	test("widens the run with more siblings and boundaries", () => {
		expect(slots(10, 30, 2, 2)).toEqual([
			0,
			1,
			"…",
			8,
			9,
			10,
			11,
			12,
			"…",
			28,
			29,
		]);
	});

	test("never folds a single page, at any width", () => {
		for (const siblings of [0, 1, 2]) {
			for (const boundaries of [0, 1, 2]) {
				for (const pageCount of [1, 5, 9, 13, 40]) {
					for (
						let pageIndex = 0;
						pageIndex < pageCount;
						pageIndex++
					) {
						const run = slots(
							pageIndex,
							pageCount,
							siblings,
							boundaries,
						);
						const shown = run.filter(slot => slot !== "…");
						expect(shown).toContain(pageIndex);
						run.forEach((slot, index) => {
							if (slot !== "…") {
								return;
							}
							const before = run[index - 1];
							const after = run[index + 1];
							const from =
								typeof before === "number" ? before + 1 : 0;
							const to =
								typeof after === "number"
									? after - 1
									: pageCount - 1;
							expect(to - from + 1).toBeGreaterThanOrEqual(
								2,
							);
						});
					}
				}
			}
		}
	});
});

describe("pageFromEntry", () => {
	test("goes to the typed page, counted from 0", () => {
		expect(pageFromEntry(7, 2, 12)).toBe(6);
	});

	test("holds a page past either end at that end", () => {
		expect(pageFromEntry(99, 2, 12)).toBe(11);
		expect(pageFromEntry(0, 2, 12)).toBe(0);
		expect(pageFromEntry(-4, 2, 12)).toBe(0);
	});

	test("rounds a fraction to the nearest page", () => {
		expect(pageFromEntry(4.4, 2, 12)).toBe(3);
		expect(pageFromEntry(4.6, 2, 12)).toBe(4);
	});

	test("stays on the current page when nothing is typed", () => {
		expect(pageFromEntry(null, 2, 12)).toBe(2);
		expect(pageFromEntry(Number.NaN, 2, 12)).toBe(2);
	});

	test("goes to the first page of an empty list", () => {
		expect(pageFromEntry(5, 0, 0)).toBe(0);
	});
});
