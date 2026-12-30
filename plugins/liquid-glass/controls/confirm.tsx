// Pi Roam's two questions before an act, `ConfirmSheet` and `ConfirmPopover`, as the kit's alert (GlassDialog `alert`):
// a press outside doesn't close it, Cancel is first and has the focus, the act the person chose is the main action. The
// act's promise is the button's `action`: the alert waits for it, stays with its refusal, and closes once it is done.

import { type Context, withAbortSignal } from "@earendil-works/pi-roam/v1";
import { ErrorLine, useAction, useMessages } from "@earendil-works/pi-roam/v1/web";
import { type ConfirmPopoverProps, type ConfirmSheetProps, useDialog } from "@earendil-works/pi-roam/v1/web/kit";
import { type ReactNode, useEffect, useRef } from "react";
import {
	GlassDialog,
	GlassDialogClose,
	GlassDialogContent,
	GlassDialogDescription,
	GlassDialogFooter,
	GlassDialogTitle,
	GlassDialogTrigger,
} from "../kit.js";
import { onEscape, usePageMenu } from "./shared.tsx";
import { codingMessages } from "./words.ts";

/** A question's own sheet: it opens as it mounts, its place in the history Pi Roam's (`useDialog`: Back closes it). */
export function GlassConfirmSheet({ onClose, title, text, act, onConfirm, children, data }: ConfirmSheetProps) {
	const { sheet, open } = useDialog(onClose);
	return (
		<GlassDialog
			alert
			onOpenChange={(next: boolean) => {
				if (!next) sheet.close();
			}}
			open={open}
		>
			<Question
				act={act}
				data={data}
				close={() => sheet.close()}
				onConfirm={onConfirm}
				open={open}
				text={text}
				title={title}
			>
				{children}
			</Question>
		</GlassDialog>
	);
}

/** A row's question, opened by the row's own button. */
export function GlassConfirmPopover({ trigger, title, text, act, onConfirm, data }: ConfirmPopoverProps) {
	const menu = usePageMenu();
	return (
		<GlassDialog alert {...menu}>
			<GlassDialogTrigger asChild>{trigger}</GlassDialogTrigger>
			<Question
				act={act}
				data={data}
				close={() => menu.onOpenChange(false)}
				onConfirm={onConfirm}
				open={menu.open}
				text={text}
				title={title}
			/>
		</GlassDialog>
	);
}

function Question({
	title,
	text,
	act,
	onConfirm,
	open,
	close,
	children,
	data,
}: {
	readonly title: string;
	readonly text: ReactNode;
	readonly act: string;
	readonly onConfirm: (ctx: Context) => Promise<unknown>;
	readonly open: boolean;
	readonly close: () => void;
	readonly children?: ReactNode;
	readonly data: ConfirmSheetProps["data"];
}) {
	const { t } = useMessages(codingMessages);
	const action = useAction();
	// Closed while the act is out (Back can't wait: the history moved): its context is aborted, so the code after its
	// call does nothing off-screen. Gone with its owner (the act removed what it was about) aborts nothing.
	const running = useRef<AbortController>(undefined);
	useEffect(() => {
		if (!open) running.current?.abort();
	}, [open]);
	const go = async () => {
		const abort = new AbortController();
		running.current = abort;
		const answer = await action.run((ctx) => onConfirm(withAbortSignal(abort.signal, ctx)));
		running.current = undefined;
		// A rejected action keeps the alert open, the refusal in it.
		if (answer.kind !== "done") throw new Error(answer.kind);
	};
	return (
		<div className="contents" data-liquid-glass="">
			<GlassDialogContent
				data-things-confirm=""
				// While the act is out only its outcome closes the question.
				onKeyDown={onEscape(() => {
					if (!action.pending) close();
				})}
				{...data}
			>
				<GlassDialogTitle>{title}</GlassDialogTitle>
				<GlassDialogDescription>{text}</GlassDialogDescription>
				{children}
				<ErrorLine text={action.error} />
				<GlassDialogFooter>
					<GlassDialogClose data-things-confirm-cancel="" disabled={action.pending}>
						{t("cancel")}
					</GlassDialogClose>
					<GlassDialogClose action={go} data-things-confirm-go="" variant="solid">
						{act}
					</GlassDialogClose>
				</GlassDialogFooter>
			</GlassDialogContent>
		</div>
	);
}
