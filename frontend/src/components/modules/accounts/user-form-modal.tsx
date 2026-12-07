"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { SwitchField } from "@/components/base/switch-field";
import { AppButton } from "@/components/base/AppButton";
import { Stepper, type Step } from "@/components/base/stepper";
import { UserReview } from "./user-review";
import { emptyFormValues } from "./factories";
import { ROLE_DESCRIPTION, ROLE_LABEL, ROLE_OPTIONS } from "./roles";
import { Role, UserFormValues } from "./types";

interface UserFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  /** Seed values for edit mode; omit (or pass undefined) for create mode. */
  initialValues?: UserFormValues;
  isSelf?: boolean;
  submitting?: boolean;
  onSubmit: (values: UserFormValues) => void;
}

type Field = "firstName" | "lastName" | "email" | "phone" | "jobTitle" | "password" | "confirmPassword";
type Errors = Partial<Record<Field, string>>;

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const DETAILS: Step = { id: "details", title: "Details", hint: "Who they are" };
const ACCESS: Step = { id: "access", title: "Access", hint: "Sign-in and role" };
const REVIEW: Step = { id: "review", title: "Review", hint: "Check and create" };

/** Editing has no review step: any step can be opened and saved. */
const STEPS = { create: [DETAILS, ACCESS, REVIEW], edit: [DETAILS, ACCESS] };

/** The fields that must be right before leaving each step. */
const STEP_FIELDS: Field[][] = [["firstName", "lastName", "email", "phone", "jobTitle"], ["password", "confirmPassword"], []];

const STEP_HEADINGS: Record<string, [string, string]> = {
  details: ["Personal details", "Name, contact details and job title."],
  access: ["Access", "The password they sign in with, and their role."],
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
  if ((mode === "create" || values.password) && values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords don't match";
  }
  return errors;
}

const stepHasError = (step: number, errors: Errors) => STEP_FIELDS[step].some((field) => errors[field]);

export function UserFormModal({
  open,
  onOpenChange,
  mode,
  initialValues,
  isSelf,
  submitting,
  onSubmit,
}: UserFormModalProps) {
  const [values, setValues] = useState<UserFormValues>(initialValues ?? emptyFormValues());
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState(0);
  /** The furthest step reached while creating; earlier ones can be revisited. */
  const [reached, setReached] = useState(0);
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

  const [heading, description] = STEP_HEADINGS[steps[step].id];
  const panel = (index: number) => (step === index ? "space-y-4" : "hidden");

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={mode === "create" ? "Add User" : "Edit User"}
      description={
        mode === "create"
          ? "Create a new account and choose a role."
          : "Update account details or role."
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

        {/* Every step stays mounted so typed values survive moving around. */}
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
            <TextInputField
              autoComplete="new-password"
              title={mode === "edit" ? "Confirm New Password" : "Confirm Password"}
              type="password"
              required={mode === "create"}
              value={values.confirmPassword}
              error={errors.confirmPassword}
              onChange={(v) => set("confirmPassword", String(v ?? ""))}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectField
                className="[&_button]:w-full"
                title="Role"
                required
                subtitle={isSelf ? "You can't change your own role" : undefined}
                disabled={isSelf || values.role === "director"}
                options={values.role === "director" ? [{ label: ROLE_LABEL.director, value: "director" as Role }] : ROLE_OPTIONS}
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

            <p className="rounded-lg border border-base bg-section p-3 text-xs text-color-muted">
              {ROLE_DESCRIPTION[values.role]}
            </p>
          </div>

          {mode === "create" && step === 2 && <UserReview values={values} onEdit={goTo} />}
        </div>
      </form>
    </Modal>
  );
}
