import type { AnyFormApi } from "@tanstack/react-form";
import type { LeaveGuardPolicy } from "../unsaved-changes/policy.ts";

const leaveGuards = new WeakMap<
	AnyFormApi,
	LeaveGuardPolicy
>();

/**
 * Records the app's `leaveGuard` default for a form its `createAppForm` hook made.
 *
 * @example
 * recordAppLeaveGuard(form, defaults.leaveGuard);
 */
export const recordAppLeaveGuard = (
	form: AnyFormApi,
	leaveGuard: LeaveGuardPolicy | undefined,
): void => {
	if (leaveGuard !== undefined) {
		leaveGuards.set(form, leaveGuard);
	}
};

/**
 * The app's `leaveGuard` default for a form, if its `createAppForm` set one.
 *
 * @example
 * const policy = leaveGuard ?? appLeaveGuard(form) ?? whenDirty;
 */
export const appLeaveGuard = (
	form: AnyFormApi,
): LeaveGuardPolicy | undefined => leaveGuards.get(form);
