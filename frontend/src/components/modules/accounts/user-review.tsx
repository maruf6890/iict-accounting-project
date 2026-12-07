import { ROLE_DESCRIPTION, ROLE_LABEL } from "./roles";
import { UserFormValues } from "./types";

function Section({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-base">
      <div className="flex items-center justify-between gap-2 border-b border-base bg-section px-3 py-2">
        <h4 className="text-sm font-medium text-color-base">{title}</h4>
        <button type="button" onClick={onEdit} className="text-xs font-medium text-primary hover:underline" aria-label={`Edit ${title.toLowerCase()}`}>
          Edit
        </button>
      </div>
      <dl className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2">{children}</dl>
    </section>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="break-words text-sm text-color-base">{children}</dd>
    </div>
  );
}

/** The last step when creating a user: everything entered, before it is saved. */
export function UserReview({ values, onEdit }: { values: UserFormValues; onEdit: (step: number) => void }) {
  return (
    <div className="space-y-3">
      <Section title="Personal details" onEdit={() => onEdit(0)}>
        <Item label="Name">{`${values.firstName.trim()} ${values.lastName.trim()}`}</Item>
        <Item label="Job title">{values.jobTitle.trim()}</Item>
        <Item label="Email">{values.email.trim().toLowerCase()}</Item>
        <Item label="Phone">{values.phone.trim()}</Item>
      </Section>
      <Section title="Access" onEdit={() => onEdit(1)}>
        <Item label="Role">{ROLE_LABEL[values.role]}</Item>
        <Item label="Can do">{ROLE_DESCRIPTION[values.role]}</Item>
      </Section>
    </div>
  );
}
