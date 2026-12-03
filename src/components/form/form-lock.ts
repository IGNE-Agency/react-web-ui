import type { AnyFormApi } from "@tanstack/react-form";
import {
	type RefCallback,
	type RefObject,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { useFailedSubmitFocus } from "../../lib/forms/failed-submit.tsx";
import { focusFirstInvalid } from "./first-invalid.ts";

type FocusHold = Readonly<{
	origin: HTMLElement;
	parked: boolean;
	ownTabIndex: boolean;
}>;

const NAMES = ["aria-label", "aria-labelledby"] as const;

const named = (form: HTMLFormElement): boolean =>
	NAMES.some(
		name => (form.getAttribute(name) ?? "").trim() !== "",
	);

const hold = (form: HTMLFormElement): FocusHold | null => {
	const origin = document.activeElement;
	if (
		!(origin instanceof HTMLElement) ||
		!form.contains(origin)
	) {
		return null;
	}
	if (!named(form)) {
		return { origin, parked: false, ownTabIndex: false };
	}
	const ownTabIndex = !form.hasAttribute("tabindex");
	if (ownTabIndex) {
		form.tabIndex = -1;
	}
	form.focus({ preventScroll: true });
	return {
		origin,
		parked: document.activeElement === form,
		ownTabIndex,
	};
};

const onParkingSpot = (
	held: FocusHold,
	form: HTMLFormElement,
): boolean => {
	const active = document.activeElement;
	return held.parked
		? active === form
		: active === null ||
				active === document.body ||
				active === held.origin;
};

const moveFocus = (
	element: HTMLElement | null,
): boolean => {
	if (
		element === null ||
		!element.isConnected ||
		element.matches(":disabled")
	) {
		return false;
	}
	element.focus({ preventScroll: true });
	return document.activeElement === element;
};

const release = (
	held: FocusHold,
	fields: HTMLFieldSetElement,
	form: HTMLFormElement,
	failed: boolean,
	submit: HTMLButtonElement | null,
): void => {
	if (
		onParkingSpot(held, form) &&
		!(failed && focusFirstInvalid(fields) !== undefined)
	) {
		[held.origin, submit, form].some(moveFocus);
	}
	if (!held.ownTabIndex) {
		return;
	}
	if (document.activeElement === form) {
		form.addEventListener(
			"blur",
			() => form.removeAttribute("tabindex"),
			{ once: true },
		);
		return;
	}
	form.removeAttribute("tabindex");
};

/** What `useFormLock` gives a `Form.Root`. */
export type FormLock = Readonly<{
	locked: boolean;
	fieldsRef: RefObject<HTMLFieldSetElement | null>;
	submitRef: RefCallback<HTMLButtonElement>;
}>;

/**
 * Locks a form one commit after it starts waiting, so focus can leave its
 * fields before they are disabled, and puts focus back once it stops: on the
 * first invalid control after a failed submit, else where it was, else on the
 * submit button, else on the form.
 *
 * @example
 * const { locked, fieldsRef, submitRef } = useFormLock(form, busy || submitting);
 */
export const useFormLock = (
	form: AnyFormApi,
	waiting: boolean,
): FormLock => {
	const [engaged, setEngaged] = useState(false);
	const [invalidRenders, setInvalidRenders] = useState(0);
	const invalidSubmits = useRef(0);
	const focusedSubmits = useRef(0);
	const content = useRef<HTMLFieldSetElement>(null);
	const held = useRef<FocusHold | null>(null);
	const submit = useRef<HTMLButtonElement | null>(null);

	useFailedSubmitFocus(form, () => {
		invalidSubmits.current += 1;
		setInvalidRenders(invalidSubmits.current);
	});

	useLayoutEffect(() => {
		const root = content.current?.form ?? null;
		if (waiting && root !== null && held.current === null) {
			held.current = hold(root);
		}
		// oxlint-disable-next-line react/set-state-in-effect -- the lock lands one commit after focus has left the fields, still before paint
		setEngaged(waiting);
	}, [waiting]);

	useLayoutEffect(() => {
		const fields = content.current;
		const root = fields?.form ?? null;
		if (waiting || fields === null || root === null) {
			return;
		}
		const failed =
			focusedSubmits.current !== invalidSubmits.current;
		focusedSubmits.current = invalidSubmits.current;
		const released = held.current;
		held.current = null;
		if (released !== null) {
			release(
				released,
				fields,
				root,
				failed,
				submit.current,
			);
		} else if (failed) {
			focusFirstInvalid(fields);
		}
		// oxlint-disable-next-line react/exhaustive-effect-dependencies -- a failed submit that never locked re-runs this; the count is read from the ref, which the failure bumps before the unlocked render
	}, [waiting, invalidRenders]);

	return {
		locked: waiting && engaged,
		fieldsRef: content,
		submitRef: element => {
			submit.current = element;
			return () => {
				if (submit.current === element) {
					submit.current = null;
				}
			};
		},
	};
};
