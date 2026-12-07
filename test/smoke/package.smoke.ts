// Packed-install TypeScript smoke: typechecked in the consumer against the
// shipped .d.ts files (scripts/check-pack-install.mjs; the master smoke takes
// .ts, so the components are built with createElement rather than JSX).
import { createElement } from "react";
import {
  Stack, Button, Status, EmptyState, Banner, CheckboxField, Editor, Reader, Tab, List, ListRow, Label, InputField,
  type StackProps, type BannerProps, type CheckboxFieldProps, type EditorProps, type ReaderProps, type TabProps,
  type ListProps, type LabelProps, type InputFieldProps, type SheetProps, type TooltipContent
} from "@scshafe/ui";
import { SuiProviders, createSuiStore, Toasts, type SuiProvidersProps, type CreateSuiStoreOptions } from "@scshafe/ui/state";
import { SUI_TOKENS, SUI_TOKEN_NAMES, type SuiToken } from "@scshafe/ui/tokens";
import { buildWebApp, type BuildWebAppOptions } from "@scshafe/ui/build";
import { useIdentity } from "@scshafe/ui/identity";

const options: CreateSuiStoreOptions = { slices: [Toasts] };
const store = createSuiStore(options);
const props: SuiProvidersProps = { store, children: null };
const first: SuiToken | undefined = SUI_TOKENS[0];
const names: readonly string[] = SUI_TOKEN_NAMES;
const stack: StackProps = { gap: "md", children: null };
const buildOptions: BuildWebAppOptions = { entry: "src/main.tsx", outfile: "dist/app.js" };
const notice: BannerProps = { tone: "danger", title: "Save failed", dismissible: true, onDismiss: () => undefined };
const agree: CheckboxFieldProps = { id: "agree", label: "Agree", checked: false, onChange: (checked: boolean) => void checked };
// 0.10.0: the components that were JavaScript take their documented props.
const tooltip: TooltipContent = "Saved 9:00";
const editor: EditorProps = { title: "Edit plan", onSubmit: (event) => void event.currentTarget, error: "Name is required.", secondaryAction: { label: "Cancel", onClick: () => undefined }, tooltip };
const reader: ReaderProps = { title: "Plan", description: "Read-only detail.", children: null };
const tab: TabProps = { id: "plans", label: "Plans", icon: "tab.plans", badge: 4, onSelect: (id: string) => void id };
const list: ListProps = { title: "Runs", count: 1, empty: { message: "No runs yet." } };
const label: LabelProps = { htmlFor: "name", required: true, children: "Name" };
const name: InputFieldProps = { id: "name", label: "Name", value: "Ada", onChange: (value: string) => void value };
const sheet: SheetProps = { open: false, onClose: () => undefined, ariaLabel: "Settings" };
// @ts-expect-error Tab's onSelect receives the tab id, a string
const badTab: TabProps = { id: "plans", label: "Plans", onSelect: (id: number) => void id };
// @ts-expect-error the banner tones are info, ok, warn and danger
const badNotice: BannerProps = { tone: "error" };
// @ts-expect-error unknown spacing token
const badStack: StackProps = { gap: "huge", children: null };

export function App() {
  return createElement(
    SuiProviders,
    props,
    createElement(
      Stack,
      stack,
      createElement(Status, { state: "running" }),
      createElement(Button, { label: "Save" }),
      createElement(EmptyState, { message: "Nothing here yet." }),
      createElement(Banner, notice),
      createElement(CheckboxField, agree),
      createElement(Editor, editor, createElement(Label, label), createElement(InputField, name)),
      createElement(Reader, reader),
      createElement(Tab, tab),
      createElement(List, list, createElement(ListRow, { title: "Nightly", status: "running", chips: ["retry_scheduled", { value: "held", tooltip }] }))
    )
  );
}
void first; void names; void buildWebApp; void buildOptions; void useIdentity; void badStack; void badNotice; void sheet; void badTab;
