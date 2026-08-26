"use client";

import { FormEvent, useEffect, useState } from "react";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { SwitchField } from "@/components/base/switch-field";
import { FileUploadField } from "@/components/base/file-upload-field";
import { Button } from "@/components/ui/button";
import { emptyFormValues } from "./factories";
import { PERMISSION_OPTIONS } from "./permissions";
import { ROLE_OPTIONS } from "./roles";
import { Permission, Role, UserFormValues } from "./types";

interface UserFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  /** Seed values for edit mode; omit (or pass undefined) for create mode. */
  initialValues?: UserFormValues;
  onSubmit: (values: UserFormValues) => void;
}

export function UserFormModal({
  open,
  onOpenChange,
  mode,
  initialValues,
  onSubmit,
}: UserFormModalProps) {
  const [values, setValues] = useState<UserFormValues>(initialValues ?? emptyFormValues());

  // Re-seed whenever the modal opens, so switching which user is being
  // edited (or going back to "create") doesn't leak the previous state.
  useEffect(() => {
    if (open) setValues(initialValues ?? emptyFormValues());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const togglePermission = (permission: Permission, checked: boolean) => {
    setValues((v) => ({
      ...v,
      permissions: checked
        ? [...v.permissions, permission]
        : v.permissions.filter((p) => p !== permission),
    }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(values);
    onOpenChange(false);
  };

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
      width="560px"
      footer={
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="user-form">
            {mode === "create" ? "Create user" : "Save changes"}
          </Button>
        </div>
      }
    >
      <form id="user-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <TextInputField
            title="First Name"
            required
            value={values.firstName}
            onChange={(v) => setValues((s) => ({ ...s, firstName: (v as string) ?? "" }))}
          />
          <TextInputField
            title="Last Name"
            required
            value={values.lastName}
            onChange={(v) => setValues((s) => ({ ...s, lastName: (v as string) ?? "" }))}
          />
        </div>

        <TextInputField
          title="Email"
          type="email"
          required
          value={values.email}
          onChange={(v) => setValues((s) => ({ ...s, email: (v as string) ?? "" }))}
        />

        <TextInputField
          title="Phone Number"
          required
          value={values.phone}
          onChange={(v) => setValues((s) => ({ ...s, phone: (v as string) ?? "" }))}
        />

        {/*
          NOTE: the base TextInputField only supports type "text" | "textarea" |
          "email" | "number" — there's no native "password" masking option in
          the shared library. Using "text" here; swap for a real password
          input (or extend TextInputField) before shipping to production.
        */}
        <TextInputField
          title="Password"
          type="text"
          subtitle={mode === "edit" ? "Leave blank to keep the current password" : undefined}
          required={mode === "create"}
          value={values.password}
          onChange={(v) => setValues((s) => ({ ...s, password: (v as string) ?? "" }))}
        />

        <SelectField
          title="Role"
          required
          options={ROLE_OPTIONS}
          value={values.role}
          onChange={(v) => setValues((s) => ({ ...s, role: v as Role }))}
        />

        <div className="grid grid-cols-2 gap-3">
          <FileUploadField
            title="Profile Photo"
            accept="image/*"
            value={values.profilePhoto}
            onChange={(files) => setValues((s) => ({ ...s, profilePhoto: files }))}
          />
          <FileUploadField
            title="Signature"
            accept="image/*"
            value={values.signature}
            onChange={(files) => setValues((s) => ({ ...s, signature: files }))}
          />
        </div>

        <div>
          <div className="mb-2 text-sm font-medium text-color-base">Permissions</div>
          <div className="space-y-1 rounded-lg border border-base bg-section p-3">
            {PERMISSION_OPTIONS.map((perm) => (
              <SwitchField
                key={perm.value}
                title={perm.label}
                subtitle={perm.description}
                checked={values.permissions.includes(perm.value)}
                onChange={(checked) => togglePermission(perm.value, checked)}
              />
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}
