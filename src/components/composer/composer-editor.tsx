import { HistoryExtension } from "@lexical/history";
import { PlainTextExtension } from "@lexical/plain-text";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalExtensionComposer } from "@lexical/react/LexicalExtensionComposer";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import {
	$createLineBreakNode,
	$createParagraphNode,
	$createTextNode,
	$getRoot,
	defineExtension,
} from "lexical";
import { clsx } from "clsx";
import { type ReactNode, useState } from "react";
import { useComposerContext } from "./composer.context.ts";
import style from "./composer-editor.module.scss";
import { EditorBehaviorPlugin } from "./editor-behavior.tsx";
import {
	$createMentionNode,
	MentionExtension,
} from "./mention-node.tsx";
import { parseMentionString } from "./mention-text.tsx";
import {
	type LineLimits,
	lineLimits,
} from "../../lib/line-limits.ts";

const seedEditorState = (value: string) => (): void => {
	const root = $getRoot();
	if (root.getFirstChild() !== null) {
		return;
	}
	const paragraph = $createParagraphNode();
	for (const token of parseMentionString(value)) {
		if (token.type === "mention") {
			paragraph.append(
				$createMentionNode(token.label, token.id),
			);
			continue;
		}
		token.text.split("\n").forEach((line, index) => {
			if (index > 0) {
				paragraph.append($createLineBreakNode());
			}
			if (line !== "") {
				paragraph.append($createTextNode(line));
			}
		});
	}
	root.append(paragraph);
};

export type ComposerEditorProps = LineLimits &
	Readonly<{
		/** The editor's accessible name, such as "Comment". */
		label: string;
		/** Editor plugins, such as `Composer.Mentions`. */
		children?: ReactNode;
		className?: string;
	}>;

/** The composer's plain-text editor, with mentions and Enter to send. */
export const ComposerEditor = ({
	label,
	minLines,
	maxLines,
	children,
	className,
}: ComposerEditorProps): ReactNode => {
	const {
		initialValue,
		disabled,
		setValue,
		mentionsListboxId,
		mentionsOpen,
		mentionsActiveOptionId,
	} = useComposerContext();

	const [extension] = useState(() =>
		defineExtension({
			name: "@igne-agency/react-web-ui/Composer",
			namespace: "composer",
			dependencies: [
				PlainTextExtension,
				HistoryExtension,
				MentionExtension,
			],
			editable: !disabled,
			onError: error => {
				throw error;
			},
			$initialEditorState: seedEditorState(initialValue),
		}),
	);

	return (
		<LexicalExtensionComposer
			extension={extension}
			contentEditable={null}>
			<div className={clsx(style.editor, className)}>
				<ContentEditable
					className={style.content}
					style={lineLimits({ minLines, maxLines })}
					aria-label={label}
					aria-disabled={disabled || undefined}
					{...(mentionsListboxId === null
						? {
								role: "textbox",
								"aria-autocomplete": "none",
							}
						: {
								role: "combobox",
								"aria-autocomplete": "list",
								"aria-expanded": mentionsOpen,
								"aria-activedescendant":
									mentionsActiveOptionId ?? undefined,
							})}
				/>
				<OnChangePlugin
					ignoreSelectionChange
					onChange={editorState =>
						editorState.read(() =>
							setValue($getRoot().getTextContent()),
						)
					}
				/>
				<EditorBehaviorPlugin />
				{children}
			</div>
		</LexicalExtensionComposer>
	);
};
