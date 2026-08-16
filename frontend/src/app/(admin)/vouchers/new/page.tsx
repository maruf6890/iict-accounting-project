"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { VoucherForm } from "@/components/modules/vouchers/voucher-form";
import { voucherApi, fundControlApi, accountingPeriodApi, voucherConfigurationApi, costCentreApi, chartOfAccountsApi, bankAccountApi } from "@/lib/api";
import type { AccountingPeriod, BankAccount, ChartOfAccount, CostCentre, FundControl, VoucherConfiguration } from "@/lib/types";
import type { VoucherFormValues } from "@/lib/schemas";

export default function NewVoucherPage() {
  const router = useRouter();
  const [fundControls, setFundControls] = React.useState<FundControl[]>([]);
  const [periods, setPeriods] = React.useState<AccountingPeriod[]>([]);
  const [voucherConfigs, setVoucherConfigs] = React.useState<VoucherConfiguration[]>([]);
  const [costCentres, setCostCentres] = React.useState<CostCentre[]>([]);
  const [chartOfAccounts, setChartOfAccounts] = React.useState<ChartOfAccount[]>([]);
  const [bankAccounts, setBankAccounts] = React.useState<BankAccount[]>([]);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    Promise.all([
      fundControlApi.list(),
      accountingPeriodApi.list(),
      voucherConfigurationApi.list(),
      costCentreApi.list(),
      chartOfAccountsApi.list(),
      bankAccountApi.list(),
    ]).then(([fc, p, vc, cc, coa, ba]) => {
      setFundControls(fc);
      setPeriods(p);
      setVoucherConfigs(vc);
      setCostCentres(cc);
      setChartOfAccounts(coa);
      setBankAccounts(ba);
    });
  }, []);

  async function handleSubmit(values: VoucherFormValues) {
    setSubmitting(true);
    try {
      await voucherApi.create(values);
      router.push("/vouchers");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader title="Add Voucher" description="Payment, Receive, Adjustment or Transfer voucher." />
      <VoucherForm
        fundControls={fundControls}
        periods={periods}
        voucherConfigs={voucherConfigs}
        costCentres={costCentres}
        chartOfAccounts={chartOfAccounts}
        bankAccounts={bankAccounts}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
