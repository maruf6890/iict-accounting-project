"use client";

import { FormEvent, useEffect, useState } from "react";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { SwitchField } from "@/components/base/switch-field";
import { FileUploadField } from "@/components/base/file-upload-field";
import { AppButton } from "@/components/base/AppButton";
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

type Errors = Partial<Record<"firstName" | "lastName" | "email" | "phone" | "jobTitle" | "password", string>>;

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function validate(values: UserFormValues, mode: "create" | "edit"): Errors {
  const errors: Errors = {};
  if (!values.firstName.trim()) errors.firstName = "First name is required";
  if (!values.lastName.trim()) errors.lastName = "Last name is required";
  if (!values.jobTitle.trim()) errors.jobTitle = "Job title is required";
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "Enter a valid email address";
  if (values.phone.trim().length < 6) errors.phone = "Enter a phone number";
  if ((mode === "create" || values.password) && !PASSWORD_RULE.test(values.password)) {
    errors.password = "At least 8 characters with upper and lower case letters and a number";
  }
  return errors;
}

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

  // Re-seed whenever the modal opens or initial values change, so switching
  // which user is being edited (or going back to "create") resets the state.
  useEffect(() => {
    if (open) {
      setValues(initialValues ?? emptyFormValues());
      setErrors({});
    }
  }, [open, initialValues]);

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

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = validate(values, mode);
    if (Object.keys(next).length > 0) return setErrors(next);
    onSubmit({ ...values, email: values.email.trim().toLowerCase() });
  };

  const isDirector = values.role === "director";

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
      width="7xl"
      footer={
        <div className="flex justify-end gap-2">
          <AppButton type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </AppButton>
          <AppButton type="submit" form="user-form" loading={submitting}>
            {mode === "create" ? "Create user" : "Save changes"}
          </AppButton>
        </div>
      }
    >
      <form id="user-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextInputField title="First Name" required value={values.firstName} tip={errors.firstName} onChange={(v) => set("firstName", String(v ?? ""))} />
          <TextInputField title="Last Name" required value={values.lastName} tip={errors.lastName} onChange={(v) => set("lastName", String(v ?? ""))} />
          <TextInputField title="Email" type="email" required value={values.email} tip={errors.email} onChange={(v) => set("email", String(v ?? ""))} />
          <TextInputField title="Phone" required placeholder="+8801XXXXXXXXX" value={values.phone} tip={errors.phone} onChange={(v) => set("phone", String(v ?? ""))} />
        </div>

        <TextInputField title="Job Title" required placeholder="Accounts Officer" value={values.jobTitle} tip={errors.jobTitle} onChange={(v) => set("jobTitle", String(v ?? ""))} />

        <TextInputField
          title={mode === "edit" ? "New Password" : "Password"}
          type="password"
          subtitle={mode === "edit" ? "Leave blank to keep the current password. Setting one signs the user out." : undefined}
          required={mode === "create"}
          value={values.password}
          tip={errors.password}
          onChange={(v) => set("password", String(v ?? ""))}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectField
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <CurrentImage
              url={editingUser?.profilePhotoUrl}
              label="Photo"
              removed={values.removePhoto}
              onRemove={() => set("removePhoto", true)}
            />
            <FileUploadField
              key={open ? `photo-${editingUser?.id ?? "new"}` : "photo-closed"}
              title="Profile Photo"
              subtitle="PNG, JPEG or WebP, up to 2 MB"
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
              key={open ? `signature-${editingUser?.id ?? "new"}` : "signature-closed"}
              title="Signature"
              subtitle="PNG, JPEG or WebP, up to 2 MB"
              accept="image/png,image/jpeg,image/webp"
              maxSizeMB={2}
              value={values.signature}
              onChange={(files) => set("signature", files)}
            />
          </div>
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
      </form>
    </Modal>
  );
}
