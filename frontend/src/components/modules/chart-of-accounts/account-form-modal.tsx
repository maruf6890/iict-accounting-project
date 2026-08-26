"use client";

import { FormEvent, useEffect, useState } from "react";
import { Modal } from "@/components/base/modal";
import { TextInputField } from "@/components/base/text-input-field";
import { SelectField } from "@/components/base/select-field";
import { Button } from "@/components/ui/button";
import { ACCOUNT_TYPE_OPTIONS } from "./account-types";
import { emptyFormValues, nodeToFormValues } from "./factories";
import { parentOptions } from "./parent-options";
import { AccountFormValues, AccountNode, AccountType } from "./types";

const ROOT_VALUE = "__root__";

interface AccountFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  /** Full flat list — used to build the Parent dropdown and block cyclic re-parenting. */
  allNodes: AccountNode[];
  /** Node being edited (edit mode only). */
  editingNode?: AccountNode;
  /** Seeds Parent when opened via a row's "Add child" action. */
  initialParentId?: string | null;
  onSubmit: (values: AccountFormValues) => void;
}

export function AccountFormModal({
  open,
  onOpenChange,
  mode,
  allNodes,
  editingNode,
  initialParentId,
  onSubmit,
}: AccountFormModalProps) {
  const [values, setValues] = useState<AccountFormValues>(
    editingNode ? nodeToFormValues(editingNode) : emptyFormValues({ parentId: initialParentId })
  );

  // Re-seed whenever the modal opens for a (possibly) different node/parent.
  useEffect(() => {
    if (!open) return;
    setValues(
      editingNode ? nodeToFormValues(editingNode) : emptyFormValues({ parentId: initialParentId })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingNode?.id, initialParentId]);

  const options = [
    { label: "— No parent (top-level group)", value: ROOT_VALUE },
    ...parentOptions(allNodes, editingNode?.id),
  ];

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={mode === "create" ? "Add Account" : "Edit Account"}
      description="Group headers (no code) can hold child accounts; leaf accounts carry a GL code."
      width="520px"
      footer={
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="account-form">
            {mode === "create" ? "Create account" : "Save changes"}
          </Button>
        </div>
      }
    >
      <form id="account-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <TextInputField
            title="Code"
            tip="GL code, e.g. 3221101. Leave blank for a group header."
            value={values.code}
            onChange={(v) => setValues((s) => ({ ...s, code: (v as string) ?? "" }))}
          />
          <SelectField
            title="Type"
            required
            options={ACCOUNT_TYPE_OPTIONS}
            value={values.type}
            onChange={(v) => setValues((s) => ({ ...s, type: v as AccountType }))}
          />
        </div>

        <TextInputField
          title="Name (English)"
          required
          value={values.nameEn}
          onChange={(v) => setValues((s) => ({ ...s, nameEn: (v as string) ?? "" }))}
        />

        <TextInputField
          title="Name (Bangla)"
          value={values.nameBn}
          onChange={(v) => setValues((s) => ({ ...s, nameBn: (v as string) ?? "" }))}
        />

        <SelectField
          title="Parent"
          searchable
          options={options}
          value={values.parentId ?? ROOT_VALUE}
          onChange={(v) =>
            setValues((s) => ({ ...s, parentId: v === ROOT_VALUE ? null : (v as string) }))
          }
        />

        <TextInputField
          title="Page Range"
          subtitle="Reference to the source ledger, optional"
          placeholder="e.g. 190-192"
          value={values.pageRange}
          onChange={(v) => setValues((s) => ({ ...s, pageRange: (v as string) ?? "" }))}
        />
      </form>
    </Modal>
  );
}
