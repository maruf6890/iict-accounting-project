import { nextId } from "./id";
import { AccountFormValues, AccountNode, AccountType } from "./types";

export function emptyFormValues(
  defaults: Partial<Pick<AccountFormValues, "parentId" | "type">> = {}
): AccountFormValues {
  return {
    code: "",
    nameEn: "",
    nameBn: "",
    type: defaults.type ?? "expense",
    parentId: defaults.parentId ?? null,
    pageRange: "",
  };
}

export function nodeToFormValues(node: AccountNode): AccountFormValues {
  return {
    code: node.code ?? "",
    nameEn: node.nameEn,
    nameBn: node.nameBn ?? "",
    type: node.type,
    parentId: node.parentId,
    pageRange: node.pageRange ?? "",
  };
}

export function formValuesToNode(
  values: AccountFormValues,
  existing: AccountNode | undefined,
  nextSortOrder: number
): AccountNode {
  return {
    id: existing?.id ?? nextId(),
    code: values.code.trim() === "" ? null : values.code.trim(),
    nameEn: values.nameEn,
    nameBn: values.nameBn.trim() === "" ? undefined : values.nameBn,
    type: values.type as AccountType,
    parentId: values.parentId,
    pageRange: values.pageRange.trim() === "" ? null : values.pageRange,
    sortOrder: existing?.sortOrder ?? nextSortOrder,
  };
}
