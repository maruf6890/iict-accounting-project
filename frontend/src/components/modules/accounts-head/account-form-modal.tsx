"use client";

import { toBnDigits, toEnDigits } from "@/lib/bn";
import { FormEvent, useEffect, useState } from "react";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { SwitchField } from "@/components/base/switch-field";
import { AppButton } from "@/components/base/AppButton";
import { ACCOUNT_TYPE_OPTIONS } from "./account-types";
import { parentOptions } from "./parent-options";
import { AccountFormValues, AccountHead, AccountType } from "./types";

const ROOT_VALUE = "__root__";

interface AccountFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  fundName: string;
  /** Every row in the fund — used to build the Parent dropdown and block cyclic re-parenting. */
  allNodes: AccountHead[];
  editingNode?: AccountHead;
  /** Seeds Parent when opened via a group row's "Add" action. */
  initialParentId?: string | null;
  submitting?: boolean;
  onSubmit: (values: AccountFormValues) => void;
}

function initialValues(
  allNodes: AccountHead[],
  editingNode?: AccountHead,
  initialParentId?: string | null
): AccountFormValues {
  if (editingNode) {
    return {
      code: editingNode.code ?? "",
      nameEn: editingNode.nameEn,
      nameBn: editingNode.nameBn ?? "",
      accountType: editingNode.accountType,
      parentId: editingNode.parentId,
      isGroup: editingNode.isGroup,
      isActive: editingNode.isActive,
    };
  }
  const parent = allNodes.find((n) => n.id === initialParentId);
  return {
    code: "",
    nameEn: "",
    nameBn: "",
    accountType: parent?.accountType ?? "expense",
    parentId: parent?.id ?? null,
    // Top-level rows are groups; rows added under a group default to heads.
    isGroup: !parent,
    isActive: true,
  };
}

export function AccountFormModal({
  open,
  onOpenChange,
  mode,
  fundName,
  allNodes,
  editingNode,
  initialParentId,
  submitting,
  onSubmit,
}: AccountFormModalProps) {
  const [values, setValues] = useState<AccountFormValues>(() =>
    initialValues(allNodes, editingNode, initialParentId)
  );
  const [errors, setErrors] = useState<{ nameEn?: string; code?: string }>({});

  // Re-seed whenever the modal opens for a (possibly) different node/parent.
  useEffect(() => {
    if (!open) return;
    setValues(initialValues(allNodes, editingNode, initialParentId));
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingNode?.id, initialParentId]);

  const parent = allNodes.find((n) => n.id === values.parentId);
  const hasChildren = !!editingNode && allNodes.some((n) => n.parentId === editingNode.id);

  const options = [
    { label: "— None (top-level group)", value: ROOT_VALUE },
    ...parentOptions(allNodes, editingNode?.id),
  ];

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!values.nameEn.trim()) next.nameEn = "Name is required";
    if (!values.isGroup && !values.code.trim()) next.code = "Account heads need a code";
    if (Object.keys(next).length) return setErrors(next);
    onSubmit(values);
  };

  const kindLabel = values.isGroup ? "group" : "account head";

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={mode === "create" ? `Add ${kindLabel}` : `Edit ${kindLabel}`}
      description={`Fund: ${fundName}`}
      width="540px"
      footer={
        <div className="flex justify-end gap-2">
          <AppButton type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </AppButton>
          <AppButton type="submit" form="account-form" loading={submitting}>
            {mode === "create" ? `Create ${kindLabel}` : "Save changes"}
          </AppButton>
        </div>
      }
    >
      <form id="account-form" noValidate onSubmit={handleSubmit} className="space-y-4">
        <SwitchField
          title="This is a group"
          subtitle={
            hasChildren
              ? "It has rows under it, so it must stay a group."
              : "Groups hold account heads or sub-groups. Heads are what budgets and vouchers post to."
          }
          checked={values.isGroup}
          disabled={hasChildren}
          onChange={(checked) => setValues((s) => ({ ...s, isGroup: checked }))}
        />

        <SelectField
          title="Parent group"
          searchable
          options={options}
          value={values.parentId ?? ROOT_VALUE}
          onChange={(v) => {
            const parentId = v === ROOT_VALUE ? null : (v as string);
            const newParent = allNodes.find((n) => n.id === parentId);
            // A child always shares its parent's account type.
            setValues((s) => ({ ...s, parentId, accountType: newParent?.accountType ?? s.accountType }));
          }}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInputField
            title="Code"
            required={!values.isGroup}
            placeholder={values.isGroup ? "EXP" : "৩২২১১০১"}
            value={toBnDigits(values.code)}
            error={errors.code}
            onChange={(v) => {
              setValues((s) => ({ ...s, code: toEnDigits(String(v ?? "")) }));
              setErrors((e) => ({ ...e, code: undefined }));
            }}
          />
          <SelectField
            title="Account type"
            required
            subtitle={parent ? "Set by the parent group" : undefined}
            options={ACCOUNT_TYPE_OPTIONS}
            value={values.accountType}
            disabled={!!parent}
            onChange={(v) => setValues((s) => ({ ...s, accountType: v as AccountType }))}
          />
        </div>

        <TextInputField
          title="Name (English)"
          required
          value={values.nameEn}
          error={errors.nameEn}
          onChange={(v) => {
            setValues((s) => ({ ...s, nameEn: String(v ?? "") }));
            setErrors((e) => ({ ...e, nameEn: undefined }));
          }}
        />

        <TextInputField
          title="Name (Bangla)"
          value={values.nameBn}
          onChange={(v) => setValues((s) => ({ ...s, nameBn: String(v ?? "") }))}
        />

        <SwitchField
          title="Active"
          subtitle="Inactive rows stay in history and in other systems, but aren't offered for new entries."
          checked={values.isActive}
          onChange={(checked) => setValues((s) => ({ ...s, isActive: checked }))}
        />
      </form>
    </Modal>
  );
}
