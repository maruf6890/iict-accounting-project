"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { SwitchField } from "@/components/base/switch-field";
import { FileUploadField } from "@/components/base/file-upload-field";
import { AppButton } from "@/components/base/AppButton";
import { Stepper, type Step } from "@/components/base/stepper";
import { UserReview } from "./user-review";
import { emptyFormValues } from "./factories";
import { PERMISSION_OPTIONS } from "./permissions";
import { ROLE_OPTIONS } from "./roles";
import { Permission, Role, UserAccount, UserFormValues } from "./types";

interface UserFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  /** Seed values for edit mode; omit (or pass undefined) for create mode. */
  initialValues?: UserFormValues;
  /** The user being edited, for showing their current photo and signature. */
  editingUser?: UserAccount | null;
  isSelf?: boolean;
  submitting?: boolean;
  onSubmit: (values: UserFormValues) => void;
}

type Field = "firstName" | "lastName" | "email" | "phone" | "jobTitle" | "password";
type Errors = Partial<Record<Field, string>>;

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const DETAILS: Step = { id: "details", title: "Details", hint: "Who they are" };
const ACCESS: Step = { id: "access", title: "Access", hint: "Sign-in and role" };
const FILES: Step = { id: "files", title: "Photo", hint: "Optional" };
const REVIEW: Step = { id: "review", title: "Review", hint: "Check and create" };

/** Editing has no review step: any step can be opened and saved. */
const STEPS = { create: [DETAILS, ACCESS, FILES, REVIEW], edit: [DETAILS, ACCESS, FILES] };

/** The fields that must be right before leaving each step. */
const STEP_FIELDS: Field[][] = [["firstName", "lastName", "email", "phone", "jobTitle"], ["password"], [], []];

const STEP_HEADINGS: Record<string, [string, string]> = {
  details: ["Personal details", "Name, contact details and job title."],
  access: ["Access", "The password they sign in with, their role and what they can do."],
  files: ["Photo and signature", "Both are optional and can be added later."],
  review: ["Review", "Check the details before creating the account."],
};

function validate(values: UserFormValues, mode: "create" | "edit"): Errors {
  const errors: Errors = {};
  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const jobTitle = values.jobTitle.trim();
  const phone = values.phone.trim();
  if (!firstName) errors.firstName = "First name is required";
  else if (firstName.length > 100) errors.firstName = "Use 100 characters or fewer";
  if (!lastName) errors.lastName = "Last name is required";
  else if (lastName.length > 100) errors.lastName = "Use 100 characters or fewer";
  if (!jobTitle) errors.jobTitle = "Job title is required";
  else if (jobTitle.length > 150) errors.jobTitle = "Use 150 characters or fewer";
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "Enter a valid email address";
  if (phone.length < 6) errors.phone = "Enter a phone number";
  else if (phone.length > 30) errors.phone = "Use 30 characters or fewer";
  if ((mode === "create" || values.password) && !PASSWORD_RULE.test(values.password)) {
    errors.password = "At least 8 characters with upper and lower case letters and a number";
  } else if (values.password.length > 128) {
    errors.password = "Use 128 characters or fewer";
  }
  return errors;
}

const stepHasError = (step: number, errors: Errors) => STEP_FIELDS[step].some((field) => errors[field]);

function CurrentImage({ url, label, onRemove, removed }: { url: string | null | undefined; label: string; onRemove: () => void; removed?: boolean }) {
  if (!url || removed) return null;
  return (
    <div className="mb-2 flex items-center gap-2 text-xs text-color-muted">
      {/* eslint-disable-next-line @next/next/no-img-element -- served from /uploads by the backend */}
      <img src={url} alt={label} className="h-10 w-10 rounded border border-base object-contain" />
      <span className="flex-1">Current {label.toLowerCase()}</span>
      <button type="button" className="text-destructive hover:underline" onClick={onRemove}>
        Remove
      </button>
    </div>
  );
}

export function UserFormModal({
  open,
  onOpenChange,
  mode,
  initialValues,
  editingUser,
  isSelf,
  submitting,
  onSubmit,
}: UserFormModalProps) {
  const [values, setValues] = useState<UserFormValues>(initialValues ?? emptyFormValues());
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState(0);
  /** The furthest step reached while creating; earlier ones can be revisited. */
  const [reached, setReached] = useState(0);
  /** Changes on every opening, so the upload fields start empty again. */
  const [session, setSession] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef<"panel" | "error" | null>(null);

  const steps = STEPS[mode];
  const isLast = step === steps.length - 1;

  // Re-seed whenever the modal opens or initial values change, so switching
  // which user is being edited (or going back to "create") resets the state.
  useEffect(() => {
    if (open) {
      setValues(initialValues ?? emptyFormValues());
      setErrors({});
      setStep(0);
      setReached(0);
      setSession((n) => n + 1);
    }
  }, [open, initialValues]);

  // After moving between steps, or a failed check, put the keyboard in the right place.
  useEffect(() => {
    const target = moveFocus.current;
    if (!target) return;
    moveFocus.current = null;
    if (target === "error") {
      panelRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    } else {
      panelRef.current?.focus({ preventScroll: true });
      panelRef.current?.closest('[role="dialog"]')?.scrollTo({ top: 0 });
    }
  }, [step, errors]);

  const goTo = (index: number) => {
    moveFocus.current = "panel";
    setStep(index);
    setReached((r) => Math.max(r, index));
  };

  const showErrors = (index: number, next: Errors) => {
    moveFocus.current = "error";
    setStep(index);
    setErrors(next);
  };

  const currentProblems = validate(values, mode);

  /** While creating, a step opens only once everything before it is filled in. */
  const canVisit = (index: number) =>
    mode === "edit" ||
    (index <= reached && STEPS[mode].slice(0, index).every((_, i) => !stepHasError(i, currentProblems)));

  /** Moves forward if this step is complete. */
  const next = () => {
    const problems = Object.fromEntries(
      STEP_FIELDS[step].filter((f) => currentProblems[f]).map((f) => [f, currentProblems[f]])
    ) as Errors;
    if (Object.keys(problems).length > 0) return showErrors(step, problems);
    goTo(step + 1);
  };

  const set = <K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const togglePermission = (permission: Permission, checked: boolean) => {
    setValues((v) => ({
      ...v,
      permissions: checked ? [...v.permissions, permission] : v.permissions.filter((p) => p !== permission),
    }));
  };

  const save = () => {
    const found = validate(values, mode);
    if (Object.keys(found).length > 0) {
      return showErrors(STEP_FIELDS.findIndex((_, i) => stepHasError(i, found)), found);
    }
    onSubmit({ ...values, email: values.email.trim().toLowerCase() });
  };

  /** Enter, and the main button: "Next" while creating, "Save" on the last step or when editing. */
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    if (mode === "create" && !isLast) next();
    else save();
  };

  const isDirector = values.role === "director";
  const [heading, description] = STEP_HEADINGS[steps[step].id];
  const panel = (index: number) => (step === index ? "space-y-4" : "hidden");

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={mode === "create" ? "Add User" : "Edit User"}
      description={
        mode === "create"
          ? "Create a new account and assign a role & permissions."
          : "Update account details, role, or permissions."
      }
      width="720px"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <AppButton type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </AppButton>
          <div className="flex flex-wrap justify-end gap-2">
            {step > 0 && (
              <AppButton type="button" variant="outline" onClick={() => goTo(step - 1)} disabled={submitting}>
                <ArrowLeft className="h-4 w-4" /> Back
              </AppButton>
            )}
            {mode === "edit" && !isLast && (
              <AppButton type="button" variant="outline" onClick={() => goTo(step + 1)} disabled={submitting}>
                Next <ArrowRight className="h-4 w-4" />
              </AppButton>
            )}
            <AppButton
              type="submit"
              form="user-form"
              loading={submitting}
              // A double click on "Next" must not carry on to "Create user".
              onClick={(e) => e.detail > 1 && e.preventDefault()}
            >
              {mode === "edit" ? "Save changes" : isLast ? "Create user" : <>Next <ArrowRight className="h-4 w-4" /></>}
            </AppButton>
          </div>
        </div>
      }
    >
      <form id="user-form" onSubmit={handleSubmit} className="space-y-5" noValidate autoComplete="off">
        <Stepper
          steps={mode === "edit" ? steps.map(({ id, title }) => ({ id, title })) : steps}
          current={step}
          isDone={(i) => mode === "create" && i < reached && !stepHasError(i, currentProblems)}
          canVisit={canVisit}
          hasError={(i) => stepHasError(i, errors)}
          onSelect={goTo}
        />

        {/* Every step stays mounted so chosen files and their previews survive moving around. */}
        <div ref={panelRef} tabIndex={-1} className="border-t border-base pt-4 focus:outline-none">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-color-base">{heading}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>

          <div className={panel(0)}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextInputField autoComplete="off" title="First Name" required value={values.firstName} error={errors.firstName} onChange={(v) => set("firstName", String(v ?? ""))} />
              <TextInputField autoComplete="off" title="Last Name" required value={values.lastName} error={errors.lastName} onChange={(v) => set("lastName", String(v ?? ""))} />
              <TextInputField autoComplete="off" title="Email" type="email" required value={values.email} error={errors.email} onChange={(v) => set("email", String(v ?? ""))} />
              <TextInputField autoComplete="off" title="Phone" required placeholder="+8801XXXXXXXXX" value={values.phone} error={errors.phone} onChange={(v) => set("phone", String(v ?? ""))} />
            </div>

            <TextInputField autoComplete="off" title="Job Title" required placeholder="Accounts Officer" value={values.jobTitle} error={errors.jobTitle} onChange={(v) => set("jobTitle", String(v ?? ""))} />
          </div>

          <div className={panel(1)}>
            <TextInputField
              autoComplete="new-password"
              title={mode === "edit" ? "New Password" : "Password"}
              type="password"
              subtitle={mode === "edit" ? "Leave blank to keep the current password. Setting one signs the user out." : undefined}
              required={mode === "create"}
              value={values.password}
              error={errors.password}
              onChange={(v) => set("password", String(v ?? ""))}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectField
                className="[&_button]:w-full"
                title="Role"
                required
                subtitle={isSelf ? "You can't change your own role" : undefined}
                disabled={isSelf}
                options={ROLE_OPTIONS}
                value={values.role}
                onChange={(v) => set("role", v as Role)}
              />
              {mode === "edit" && (
                <SwitchField
                  title="Active"
                  subtitle={isSelf ? "You can't deactivate yourself" : "Inactive users can't sign in"}
                  disabled={isSelf}
                  checked={values.isActive}
                  onChange={(checked) => set("isActive", checked)}
                />
              )}
            </div>

            <div>
              <div className="mb-2 text-sm font-medium text-color-base">Permissions</div>
              {isDirector ? (
                <p className="rounded-lg border border-base bg-section p-3 text-xs text-color-muted">
                  Directors have full access, so individual permissions don&apos;t apply.
                </p>
              ) : (
                <div className="space-y-1 rounded-lg border border-base bg-section p-3">
                  {isSelf && <p className="mb-1 text-xs text-color-muted">You can&apos;t change your own permissions.</p>}
                  {PERMISSION_OPTIONS.map((perm) => (
                    <SwitchField
                      key={perm.value}
                      title={perm.label}
                      subtitle={perm.description}
                      disabled={isSelf}
                      checked={values.permissions.includes(perm.value)}
                      onChange={(checked) => togglePermission(perm.value, checked)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className={panel(2)}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <CurrentImage
                  url={editingUser?.profilePhotoUrl}
                  label="Photo"
                  removed={values.removePhoto}
                  onRemove={() => set("removePhoto", true)}
                />
                <FileUploadField
                  key={`photo-${session}`}
                  title="Profile Photo"
                  accept="image/png,image/jpeg,image/webp"
                  maxSizeMB={2}
                  value={values.profilePhoto}
                  onChange={(files) => set("profilePhoto", files)}
                />
              </div>
              <div>
                <CurrentImage
                  url={editingUser?.signatureUrl}
                  label="Signature"
                  removed={values.removeSignature}
                  onRemove={() => set("removeSignature", true)}
                />
                <FileUploadField
                  key={`signature-${session}`}
                  title="Signature"
                  accept="image/png,image/jpeg,image/webp"
                  maxSizeMB={2}
                  value={values.signature}
                  onChange={(files) => set("signature", files)}
                />
              </div>
            </div>
          </div>

          {mode === "create" && step === 3 && <UserReview values={values} onEdit={goTo} />}
        </div>
      </form>
    </Modal>
  );
}
