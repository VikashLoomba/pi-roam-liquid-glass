// The rows of Pi Roam's settings that hold a control, with the kit's in place of Elanor's: `SwitchRow` (Switch),
// `CheckRow` (Checkbox), `PickRow` (GlassTabs for two or three short choices, GlassMenu for a few, GlassSelect with its
// search for many), `InputRow` and `SearchField` (GlassInput). Rows with no control (a value, an action, a link) stay
// Pi Roam's: the kit's guide keeps glass on the controls and the panels plain.

import { IconButton } from "@earendil-works/elanor-react";
import {
	ChevronRightIcon,
	ExpandMoreIcon,
	MoreHorizIcon,
	SearchIcon,
	useMessages,
	useNarrowViewport,
	ValueRow,
} from "@earendil-works/pi-roam/v1/web";
import type {
	CheckRowProps,
	InputRowProps,
	PickRowProps,
	RowListProps,
	SearchFieldProps,
	SwitchRowProps,
} from "@earendil-works/pi-roam/v1/web/kit";
import { useEffect, useState } from "react";
import {
	Checkbox,
	Field,
	FieldDescription,
	FieldLabel,
	GlassButtonGroup,
	GlassButtonGroupItem,
	GlassInput,
	GlassMenu,
	GlassMenuContent,
	GlassMenuRadioGroup,
	GlassMenuRadioItem,
	GlassMenuTrigger,
	GlassSelect,
	GlassTabs,
	Switch,
} from "../kit.js";
import { messages } from "../messages.ts";
import { onEscape, Row, usePageMenu } from "./shared.tsx";
import { codingMessages, commandsMessages } from "./words.ts";

/** How long after a press without the asked value the control is put back (ms), once no write is out. */
const REFUSED_AFTER = 1500;

/**
 * The kit's Switch and Checkbox turn at the press and keep that state themselves; here the server has the last word. A
 * press it refuses changes no prop, so the control would go on showing what was asked: the key answered changes then,
 * and the control starts anew from `checked`.
 */
function useServersWord(checked: boolean, writing: boolean) {
	const [asked, setAsked] = useState<boolean>();
	const [key, setKey] = useState(0);
	useEffect(() => {
		if (asked === undefined || writing) return;
		if (asked === checked) return setAsked(undefined);
		const refused = setTimeout(() => {
			setAsked(undefined);
			setKey((count) => count + 1);
		}, REFUSED_AFTER);
		return () => clearTimeout(refused);
	}, [asked, checked, writing]);
	return { key, setAsked };
}

export function GlassSwitchRow({
	label,
	description,
	checked,
	onChange,
	disabled = false,
	more,
	href,
	Icon,
	data,
}: SwitchRowProps) {
	const { key, setAsked } = useServersWord(checked, disabled);
	const control = (
		<Switch
			checked={checked}
			disabled={onChange === undefined || disabled}
			key={key}
			label=""
			onChange={(next) => {
				setAsked(next);
				// After the press's click: the switch turns as the pointer lifts and passes over the click that follows. The
				// row is disabled as its write starts, and a disabled button gets no click: it would pass over the next press.
				setTimeout(() => onChange?.(next));
			}}
			size="sm"
		/>
	);
	if (href !== undefined)
		// The row's press opens `href`; the switch is a target of its own beside the link.
		return (
			<li
				className="relative flex items-center border-0 border-b border-solid border-line"
				data-liquid-glass=""
				{...data}
			>
				<a
					className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-md px-(--semantic-dimension-space-padding-small) py-1.5 text-ink no-underline hover:bg-hover active:bg-press"
					href={href}
				>
					{Icon === undefined ? null : (
						<span className="inline-flex size-(--semantic-dimension-size-icon) shrink-0 text-ink-soft [&_svg]:size-full">
							<Icon />
						</span>
					)}
					<span className="flex min-w-0 flex-1 flex-col pr-16">
						<span className="truncate">{label}</span>
						{description === undefined ? null : (
							<span className="text-ink-soft [font:var(--semantic-typography-ui-secondary)]">{description}</span>
						)}
					</span>
					<ChevronRightIcon className="size-(--semantic-dimension-size-icon) shrink-0 text-ink-soft" />
				</a>
				{/* biome-ignore lint/a11y/noLabelWithoutControl: the kit's switch (`control`) is a button inside it. */}
				<label className="absolute inset-y-0 right-10 flex items-center">
					<span className="sr-only">{label}</span>
					{control}
				</label>
			</li>
		);
	return (
		<Row
			after={
				more === undefined ? undefined : (
					<IconButton
						aria-label={more.label}
						density="compact"
						hierarchy="tertiary"
						onClick={more.onChoose}
						{...more.data}
					>
						<MoreHorizIcon />
					</IconButton>
				)
			}
			as="label"
			data={data}
			description={description}
			Icon={Icon}
			label={label}
		>
			{control}
		</Row>
	);
}

export function GlassCheckRow({ label, description, checked, onChange, disabled = false, data }: CheckRowProps) {
	const { key, setAsked } = useServersWord(checked, disabled);
	return (
		<Row as="label" data={data} description={description} label={label}>
			<Checkbox
				checked={checked}
				disabled={onChange === undefined || disabled}
				key={key}
				label=""
				onChange={(next) => {
					setAsked(next);
					onChange?.(next);
				}}
				size="md"
			/>
		</Row>
	);
}

/** Choices that fit side by side at a row's end. */
const SIDE_BY_SIDE = { count: 3, letters: 10 };
/** More choices than this are searched, not read: a select, which is taller than a row's other controls. */
const MENU_MAX = 12;

export function GlassPickRow(props: PickRowProps<string>) {
	const { label, description, options, value, placeholder, onPick, data } = props;
	const { t: coding } = useMessages(codingMessages);
	const { t: command } = useMessages(commandsMessages);
	const narrow = useNarrowViewport();
	const chosen = options.find((option) => option.value === value);
	const shown = chosen?.label ?? placeholder ?? "";
	if (onPick === undefined) return <ValueRow data={data} description={description} label={label} value={shown} />;
	const name = typeof label === "string" ? label : shown;
	const pick = (next: string) => {
		if (props.pending !== true && next !== value) onPick(next);
	};
	const sideBySide =
		!narrow &&
		chosen !== undefined &&
		options.length <= SIDE_BY_SIDE.count &&
		options.every((option) => option.label.length <= SIDE_BY_SIDE.letters);
	return (
		<Row data={data} description={description} label={label}>
			{sideBySide ? (
				<GlassTabs
					aria-label={name}
					onValueChange={pick}
					options={options}
					size="sm"
					surface="frosted"
					value={value}
				/>
			) : options.length <= MENU_MAX ? (
				<PickMenu name={name} onPick={pick} options={options} shown={shown} value={value} />
			) : (
				// The select's search closes it at Escape by itself.
				// biome-ignore lint/a11y/noStaticElementInteractions: it only hears the keys of the select inside it.
				<div className="contents" onKeyDown={onEscape()} role="presentation">
					<GlassSelect
						className={`${narrow ? "w-44" : "w-56"} shrink-0 gap-0!`}
						empty={command("nothingFound")}
						// The row shows it: here for assistive technology only.
						label={<span className="sr-only">{label}</span>}
						onValueChange={(next) => {
							if (next !== null) pick(next);
						}}
						options={[...options]}
						placeholder={placeholder}
						surface="frosted"
						search={coding("search")}
						value={chosen === undefined ? null : value}
					/>
				</div>
			)}
		</Row>
	);
}

/** One choice among a few, out of a row's button. */
function PickMenu({
	name,
	shown,
	options,
	value,
	onPick,
}: Pick<PickRowProps<string>, "options" | "value"> & {
	readonly name: string;
	readonly shown: string;
	readonly onPick: (value: string) => void;
}) {
	const menu = usePageMenu();
	return (
		<GlassMenu {...menu} surface="frosted">
			<GlassButtonGroup aria-label={name} size="sm" surface="frosted">
				<GlassMenuTrigger asChild>
					<GlassButtonGroupItem aria-label={`${name}: ${shown}`}>
						{shown}
						<ExpandMoreIcon />
					</GlassButtonGroupItem>
				</GlassMenuTrigger>
			</GlassButtonGroup>
			<GlassMenuContent align="end" onKeyDown={onEscape(() => menu.onOpenChange(false))}>
				<GlassMenuRadioGroup onValueChange={(next: unknown) => onPick(String(next))} value={value}>
					{options.map((option) => (
						<GlassMenuRadioItem
							closeOnSelect
							data-pick-option={option.value}
							key={option.value}
							value={option.value}
						>
							{option.label}
						</GlassMenuRadioItem>
					))}
				</GlassMenuRadioGroup>
			</GlassMenuContent>
		</GlassMenu>
	);
}

export function GlassInputRow({
	label,
	description,
	value,
	onChange,
	onSubmit,
	placeholder,
	secret = false,
	autoFocus = false,
	end,
	data,
}: InputRowProps) {
	const { t } = useMessages(messages);
	return (
		<li className="flex items-center gap-2 border-0 border-b border-solid border-line">
			<div className="min-w-0 flex-1" data-liquid-glass="">
				<Field className="flex min-h-12 items-center gap-3 px-(--semantic-dimension-space-padding-small) py-1.5">
					<span className="flex min-w-0 flex-1 flex-col">
						<FieldLabel className="truncate">{label}</FieldLabel>
						{description === undefined ? null : (
							<FieldDescription className="text-ink-soft [font:var(--semantic-typography-ui-secondary)]">
								{description}
							</FieldDescription>
						)}
					</span>
					<GlassInput
						autoComplete="off"
						autoFocus={autoFocus}
						className="w-64 max-w-[60%]"
						clearLabel={t("clear")}
						surface="frosted"
						onKeyDown={(event) => {
							if (event.key === "Enter") onSubmit?.();
						}}
						onValueChange={onChange}
						placeholder={placeholder}
						size="sm"
						type={secret ? "password" : "text"}
						value={value}
						{...data}
					/>
				</Field>
			</div>
			{end}
		</li>
	);
}

/** Pi Roam's longest query (`QUERY_MAX`). */
const QUERY_LETTERS = 200;

export function GlassSearchField({
	placeholder,
	value,
	onChange,
	autoFocus = true,
	clearLabel,
	data,
}: SearchFieldProps) {
	const { t } = useMessages(messages);
	const narrow = useNarrowViewport();
	return (
		<div className="self-stretch p-1" data-liquid-glass="">
			<GlassInput
				aria-label={placeholder}
				autoFocus={autoFocus && !narrow}
				className="w-full"
				clearLabel={clearLabel ?? t("clear")}
				surface="frosted"
				maxLength={QUERY_LETTERS}
				onKeyDown={(event) => {
					if (clearLabel === undefined || event.key !== "Escape" || value === "" || event.nativeEvent.isComposing)
						return;
					event.preventDefault();
					event.stopPropagation();
					onChange("");
				}}
				onValueChange={onChange}
				placeholder={placeholder}
				start={<SearchIcon />}
				value={value}
				{...data}
			/>
		</div>
	);
}

/** A settings group, as in System Settings: its rows on one rounded card. Opaque: the kit's glass reads light or dark from it. */
export function GlassRowList({ children, data }: RowListProps) {
	return (
		<ul
			className="m-0 flex w-full list-none flex-col self-stretch rounded-xl bg-group px-2 py-0 [&>:last-child]:border-b-0!"
			{...data}
		>
			{children}
		</ul>
	);
}
