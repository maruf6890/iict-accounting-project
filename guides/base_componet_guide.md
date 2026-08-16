---
title: Base UI Components
description: Design tokens and usage guide for the finance app's base component library.
---

# Base UI Components

A small library of form and overlay primitives built on shadcn/ui + Radix, sharing one
consistent field pattern and a 5-layer background system. Every component lives in
`components/base/`.

## Install

```bash
npx shadcn@latest add input textarea switch select popover command badge calendar
npm install @radix-ui/react-dialog lucide-react
```

Replace your `app/globals.css` with the one from this library — it adds the design tokens
below on top of your existing shadcn theme without touching shadcn's own component tokens
(`--card`, `--popover`, `--muted`, etc).

---

## Design tokens

### Layers (background depth)

| Class | Use it for |
|---|---|
| `bg-background` | The page canvas |
| `bg-surface` | Elevated panels/cards on the canvas |
| `bg-section` | A grouped block recessed inside a surface |
| `bg-subsection` | Nested content inside a section |
| `bg-overlay` | Modals, dropdowns, popovers — topmost |

### Borders & text

| Class | Use it for |
|---|---|
| `border-base` | Default resting border |
| `border-hover` | Stronger border on hover/focus — pair as `border-base hover:border-hover` |
| `text-ink` | Primary body text |
| `text-muted` | Secondary/helper text |

> `text-ink` is deliberately **not** called `text-base` — Tailwind already reserves
> `text-base` for font-size (1rem), so reusing it for color would silently clash.

### Inverted

| Class | Use it for |
|---|---|
| `bg-inverted` | A dark chip/tooltip on a light theme, or vice versa |
| `text-inverted` | Text paired with `bg-inverted` |

---

## Shared field pattern

`TextInputField`, `FileUploadField`, `SwitchField`, `SelectField`, and `DateTimeField` all
share the same header:

| Prop | Type | Notes |
|---|---|---|
| `title` | `string` | Required. Field label. |
| `subtitle?` | `string` | Optional line under the title. |
| `required?` | `boolean` | Shows a red `*` after the title. |
| `tip?` | `string` | Optional helper text under the field. |
| `id?` / `name?` | `string` | Pass-through to the underlying input. |
| `className?` | `string` | Styles the outer wrapper. |

---

## TextInputField

Wraps shadcn `Input` / `Textarea`. Handles `text`, `textarea`, `email`, and `number`.

```tsx
import { TextInputField } from "@/components/base/text-input-field";

<TextInputField
  title="Budget Amount"
  subtitle="Annual allocation for this department"
  required
  type="number"
  tip="Enter whole dollars, no commas"
  value={amount}
  onChange={setAmount}
/>
```

| Prop | Type | Default |
|---|---|---|
| `type?` | `"text" \| "textarea" \| "email" \| "number"` | `"text"` |
| `rows?` | `number` — only used when `type="textarea"` | `4` |
| `placeholder?` | `string` | per-type default (`"Enter text"`, `"name@example.com"`, `"0"`, `"Enter details"`) |
| `value?` | `string \| number \| undefined \| null` | — |
| `onChange?` | `(value: string \| number \| undefined) => void` | — |
| `inputClassName?` | `string` — styles the input/textarea itself, separate from `className` | — |

**Number fields** render as `inputMode="numeric"` text inputs (not native `type="number"`)
and block any non-digit keystroke — this is a UX guard, not full validation. Validate on
submit for anything feeding a calculation.

---

## FileUploadField

Drag-and-drop upload with image thumbnails and type-based icons for everything else.

```tsx
import { FileUploadField } from "@/components/base/file-upload-field";

<FileUploadField
  title="Supporting Documents"
  required
  multiple
  maxFiles={5}
  maxSizeMB={10}
  accept="image/*,.pdf,.docx"
  onChange={(files) => setDocs(files)}
/>
```

| Prop | Type | Default |
|---|---|---|
| `accept?` | `string` — mime patterns (`image/*`) or extensions (`.pdf`) | accepts anything |
| `multiple?` | `boolean` | `false` |
| `maxFiles?` | `number` — only relevant when `multiple` | — |
| `maxSizeMB?` | `number` | — |
| `value?` | `UploadedFile[]` — seeds the **initial** list only | `[]` |
| `onChange?` | `(files: UploadedFile[]) => void` | — |

`UploadedFile` is `{ id: string; file: File; previewUrl?: string }`.

> File inputs can't be truly React-controlled (browsers block programmatically setting
> `input.files`). The component owns its state after mount and reports every change via
> `onChange` — passing a new `value` later won't reset it.

---

## SwitchField

```tsx
import { SwitchField } from "@/components/base/switch-field";

<SwitchField
  title="Recurring Expense"
  subtitle="This request repeats every fiscal year"
  checked={isRecurring}
  onChange={setIsRecurring}
/>
```

| Prop | Type |
|---|---|
| `checked?` | `boolean` |
| `onChange?` | `(checked: boolean) => void` |

---

## SelectField

Single select (native shadcn `Select`) or a searchable multi-select combobox with
removable badges — same component, switched by `multiple`.

```tsx
import { SelectField } from "@/components/base/select-field";

<SelectField title="Fiscal Year" required options={years} value={year} onChange={(v) => setYear(v as string)} />

<SelectField
  title="Funding Sources"
  subtitle="Select all that apply"
  multiple
  options={fundingSources}
  value={sources}
  onChange={(v) => setSources(v as string[])}
/>
```

| Prop | Type | Default |
|---|---|---|
| `options` | `{ label: string; value: string; disabled?: boolean }[]` | — |
| `multiple?` | `boolean` | `false` |
| `searchable?` | `boolean` — adds a search box even in single-select mode | `false` |
| `value?` | `string` (single) or `string[]` (multiple) | — |
| `onChange?` | `(value: string \| string[]) => void` | — |

The return type of `onChange` isn't narrowed by `multiple`, so cast on your end
(`v as string` / `v as string[]`) depending on which mode you're using.

---

## DateTimeField

Date, time, or both — with min/max bounds and specific blocked-out dates.

```tsx
import { DateTimeField } from "@/components/base/date-time-field";

<DateTimeField
  title="Budget Submission Deadline"
  required
  mode="date"
  minDate={new Date()}
  maxDate={new Date(2026, 11, 31)}
  disabledDates={[new Date(2026, 10, 27)]}
  tip="Must fall within the current fiscal year"
  value={deadline}
  onChange={(v) => setDeadline(v as Date)}
/>
```

| Prop | Type | Default |
|---|---|---|
| `mode?` | `"both" \| "date" \| "time"` | `"both"` |
| `minDate?` / `maxDate?` | `Date` — inclusive range | — |
| `disabledDates?` | `Date[]` — individual blocked dates on top of the range | — |
| `value?` | `Date` for `"date"`/`"both"`, `"HH:mm"` string for `"time"` | — |
| `onChange?` | `(value: Date \| string \| undefined) => void` | — |

`"both"` shows a calendar plus a time row with a **Done** button (so the user can pick
both before confirming). `"date"` closes immediately on pick. `"time"` skips the popover
entirely and renders a native time input.

> `value`'s type depends on `mode` — a deliberate tradeoff to keep one component instead
> of three. Cast (`as Date` / `as string`) based on which mode you're using.

---

## Combobox

The raw searchable single-select primitive — no label header, for toolbars, table
filters, or embedding inside your own custom forms. `SelectField`'s single-searchable
mode uses the same underlying pattern.

```tsx
import { Combobox } from "@/components/base/combobox";

<Combobox
  options={departments}
  value={filterDept}
  onChange={setFilterDept}
  placeholder="Filter by department"
/>
```

| Prop | Type | Default |
|---|---|---|
| `options` | `{ label: string; value: string; disabled?: boolean }[]` | — |
| `value?` | `string` | — |
| `onChange?` | `(value: string \| undefined) => void` | — |
| `clearable?` | `boolean` — re-selecting the current value clears it | `true` |

---

## Modal

Built directly on `@radix-ui/react-dialog` (not shadcn's `Dialog` wrapper, which hardcodes
its own close button) — full control over the close button and width.

```tsx
import { Modal } from "@/components/base/modal";

// Default: X top-right, 480px wide
<Modal open={open} onOpenChange={setOpen} title="Edit Budget Line" description="Update the allocation.">
  {/* content */}
</Modal>

// No close button
<Modal open={open} onOpenChange={setOpen} title="Confirm Submission" showCloseButton={false} footer={<Button>Submit</Button>} />

// Custom close button + custom width
<Modal
  open={open}
  onOpenChange={setOpen}
  title="Fund Transfer"
  width="720px"
  closeButton={<button className="absolute right-4 top-4 text-xs text-muted hover:text-ink">Cancel</button>}
/>
```

| Prop | Type | Default |
|---|---|---|
| `title` | `string` | required |
| `description?` | `string` | — |
| `showCloseButton?` | `boolean` | `true` |
| `closeButton?` | `React.ReactNode` — replaces the default X | — |
| `width?` | `string` — CSS width (`"480px"`, `"90vw"`) | `"480px"` |
| `footer?` | `React.ReactNode` | — |

`closeButton` is wrapped in `DialogPrimitive.Close asChild`, so whatever you pass needs to
render a real DOM node that forwards a ref and `onClick` — a plain `<button>` or any
shadcn `Button` works.

---

## DeleteDialog

A destructive-action confirmation, composed on top of `Modal`.

```tsx
import { DeleteDialog } from "@/components/base/delete-dialog";

<DeleteDialog
  open={confirmOpen}
  onOpenChange={setConfirmOpen}
  itemName="FY2026 — Chemistry Dept Budget"
  loading={isDeleting}
  onConfirm={async () => {
    setIsDeleting(true);
    await deleteBudgetLine(id);
    setIsDeleting(false);
    setConfirmOpen(false);
  }}
/>
```

| Prop | Type | Default |
|---|---|---|
| `itemName?` | `string` — used to auto-build the default title/description | — |
| `title?` / `description?` | `string` — override the auto-generated text | — |
| `confirmLabel?` / `cancelLabel?` | `string` | `"Delete"` / `"Cancel"` |
| `loading?` | `boolean` — disables both buttons and the close button, shows a spinner | `false` |
| `onConfirm` | `() => void \| Promise<void>` | required |
| `width?` | `string` | `"420px"` |

---

## Full example: everything together

`components/base/budget-requests-demo.tsx` wires all eight components into one screen:

- A toolbar `Combobox` filters a list of requests.
- **New Request** opens a `Modal` containing a form built from `TextInputField` (text,
  number, email, textarea), `SelectField` (single + multi), `DateTimeField`,
  `SwitchField`, and `FileUploadField`.
- Each list row has a delete action that opens `DeleteDialog`.

```tsx
import { BudgetRequestsDemo } from "@/components/base/budget-requests-demo";

export default function Page() {
  return <BudgetRequestsDemo />;
}
```

Use it as a working reference for how the pieces compose — copy the patterns (form state
shape, the `<form id="..." />` + `<button form="...">` trick for a submit button living in
`Modal`'s `footer`, etc.) into your real screens.