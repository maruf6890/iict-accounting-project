import { PERMISSION_OPTIONS } from "./permissions";
import { ROLE_LABEL } from "./roles";
import { UploadedFile, UserFormValues } from "./types";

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

function ImageValue({ files, label }: { files?: UploadedFile[]; label: string }) {
  const file = files?.[0];
  if (!file) return <span className="text-muted-foreground">Not added</span>;
  return file.previewUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file
    <img src={file.previewUrl} alt={label} className="mt-1 h-14 w-28 rounded border border-base object-contain" />
  ) : (
    <span>{file.file.name}</span>
  );
}

/** The last step when creating a user: everything entered, before it is saved. */
export function UserReview({ values, onEdit }: { values: UserFormValues; onEdit: (step: number) => void }) {
  const permissions = PERMISSION_OPTIONS.filter((p) => values.permissions.includes(p.value)).map((p) => p.label);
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
        <Item label="Permissions">
          {values.role === "director" ? "Full access" : permissions.length ? permissions.join(", ") : "None"}
        </Item>
      </Section>
      <Section title="Photo and signature" onEdit={() => onEdit(2)}>
        <Item label="Profile photo">
          <ImageValue files={values.profilePhoto} label="Chosen profile photo" />
        </Item>
        <Item label="Signature">
          <ImageValue files={values.signature} label="Chosen signature" />
        </Item>
      </Section>
    </div>
  );
}
