import type {
	AriaAttributes,
	MouseEventHandler,
} from "react";
import { useBusyPhase } from "../../lib/hooks/use-busy-phase.ts";

/** What a button's busy state reads: whether it is busy, and what the caller passed for the handler and attributes it takes over. */
export type ButtonBusyOptions = Readonly<{
	busy: boolean;
	onClick: MouseEventHandler<HTMLButtonElement> | undefined;
	ariaDisabled: AriaAttributes["aria-disabled"];
	ariaBusy: AriaAttributes["aria-busy"];
}>;

/** The attributes a busy button sets on its element. */
export type ButtonBusyAttributes = Readonly<{
	"aria-busy": AriaAttributes["aria-busy"];
	"aria-disabled": AriaAttributes["aria-disabled"];
	"data-busy": "" | undefined;
	onClick: MouseEventHandler<HTMLButtonElement>;
}>;

/**
 * A button's busy state: while `busy` it keeps focus but refuses clicks, and
 * `shown` turns on once the wait has lasted 150 ms, held at least 200 ms.
 *
 * @example
 * const { shown, attributes } = useButtonBusy({ busy, onClick, ariaDisabled, ariaBusy });
 */
export const useButtonBusy = ({
	busy,
	onClick,
	ariaDisabled,
	ariaBusy,
}: ButtonBusyOptions): Readonly<{
	shown: boolean;
	attributes: ButtonBusyAttributes;
}> => {
	const shown = useBusyPhase({ busy }) !== "fresh";
	return {
		shown,
		attributes: {
			"aria-busy": shown || ariaBusy,
			"aria-disabled": busy || ariaDisabled,
			"data-busy": busy ? "" : undefined,
			onClick: event => {
				if (busy) {
					event.preventDefault();
					return;
				}
				onClick?.(event);
			},
		},
	};
};
