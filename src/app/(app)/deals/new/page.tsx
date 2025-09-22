"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider, useFieldArray, useFormContext, Controller } from "react-hook-form";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/shared/DatePicker";
import { DealCreateSchema, type DealCreateInput } from "./schema";
import { calculateCriticalDates } from "@/lib/businessDays";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StateSelect } from "@/components/shared/StateSelect";

type Client = { id: string; name: string };

export default function NewDealPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const methods = useForm<DealCreateInput>({
    resolver: zodResolver(DealCreateSchema as z.ZodType<any>),
    defaultValues: {
      step1: { propertyAddress: { street: "", city: "", state: "", county: "", zip: "" } },
      step2: { buyer: { name: "" }, seller: { name: "" } },
      step3: { purchasePrice: undefined as any, deposits: [], costAllocationsPairs: [] },
      step4: { effectiveDate: new Date(), escrowOpeningDate: new Date(), extensions: [] },
    },
    mode: "onChange",
  });

  const { handleSubmit, setValue, watch, register, control } = methods;
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function goToStep(newStep: number) {
    if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
    stepTimerRef.current = setTimeout(() => {
      setStep(Math.max(1, Math.min(4, newStep)));
    }, 30);
  }

  function toISO(value: any) {
    if (!value) return undefined;
    const d = value instanceof Date ? value : new Date(value);
    return d.toISOString();
  }

  async function onSubmit(data: DealCreateInput) {
    const ses = await fetch("/api/auth/refresh", { method: "POST" }).then((r) => r.json());
    const firmId = ses?.data?.session?.user?.firmId as string | undefined;
    if (!firmId) return;

    const crit = data.step4.effectiveDate
      ? calculateCriticalDates({
          effectiveDate: new Date(data.step4.effectiveDate),
          titleReviewDays: data.step4.titleReviewDays ?? null,
          feasibilityDays: data.step4.feasibilityDays ?? null,
          entitlementDays: data.step4.entitlementDays ?? null,
          closingDays: data.step4.closingDays ?? null,
        })
      : {};

    const costAlloc: Record<string, number> = {};
    for (const pair of data.step3.costAllocationsPairs ?? []) {
      if (pair.key) costAlloc[pair.key] = pair.value;
    }

    const body = {
      clientId: data.step1.clientId ?? null,
      newClientName: data.step1.newClientName ?? null,
      dealName: data.step1.dealName,
      propertyAddress: data.step1.propertyAddress,
      buyer: data.step2.buyer,
      seller: data.step2.seller,
      buyerAttorney: data.step2.buyerAttorney ?? null,
      sellerAttorney: data.step2.sellerAttorney ?? null,
      buyerBroker: data.step2.buyerBroker ?? null,
      sellerBroker: data.step2.sellerBroker ?? null,
      lender: data.step2.lender ?? null,
      escrowAgent: data.step2.escrowAgent ?? null,
      purchasePrice: data.step3.purchasePrice,
      deposits: data.step3.deposits,
      costAllocations: costAlloc,
      effectiveDate: toISO(data.step4.effectiveDate),
      escrowOpeningDate: toISO(data.step4.escrowOpeningDate),
      titleReviewDeadline: toISO((data.step4 as any).titleReviewDeadline ?? (crit as any).titleReviewDeadline),
      feasibilityPeriodEnd: toISO((data.step4 as any).feasibilityPeriodEnd ?? (crit as any).feasibilityPeriodEnd),
      entitlementPeriodEnd: toISO((data.step4 as any).entitlementPeriodEnd ?? (crit as any).entitlementPeriodEnd),
      closingDate: toISO((data.step4 as any).closingDate ?? (crit as any).closingDate),
      extensions: data.step4.extensions,
    };

    const res = await fetch(`/api/firms/${firmId}/deals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((r) => r.json());

    const id = res?.data?.id;
    if (id) router.push(`/deals/${id}`);
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Create New Deal</h1>
          <div className="space-x-2">
            {step > 1 ? (
              <Button type="button" variant="outline" onClick={() => goToStep(step - 1)}>
                Back
              </Button>
            ) : null}
            {step < 4 ? (
              <Button type="button" onClick={() => goToStep(step + 1)}>
                Next
              </Button>
            ) : (
              <Button type="submit">Create Deal</Button>
            )}
          </div>
        </div>

        {step === 1 ? <Step1 /> : null}
        {step === 2 ? <Step2 /> : null}
        {step === 3 ? <Step3 control={control} register={register} /> : null}
        {step === 4 ? <Step4 /> : null}
      </form>
    </FormProvider>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function Step1() {
  const { register } = useFormContextSafe();
  return (
    <div className="space-y-4">
      <ClientSelector />
      <Field label="Deal Name">
        <Input {...register("step1.dealName")} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Street">
          <Input {...register("step1.propertyAddress.street")} />
        </Field>
        <Field label="City">
          <Input {...register("step1.propertyAddress.city")} />
        </Field>
        <Field label="State">
          <Controller
            name="step1.propertyAddress.state"
            render={({ field }) => (
              <StateSelect value={field.value as any} onChange={field.onChange} />
            )}
          />
        </Field>
        <Field label="County">
          <Input {...register("step1.propertyAddress.county")} />
        </Field>
        <Field label="ZIP">
          <Input {...register("step1.propertyAddress.zip")} />
        </Field>
      </div>
    </div>
  );
}

function ClientSelector() {
  const { setValue, watch } = useFormContextSafe();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const clientIdFromQuery = searchParams.get("clientId");
  const clientId = watch("step1.clientId");
  const newClientName = watch("step1.newClientName");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const ses = await fetch("/api/auth/refresh", { method: "POST" }).then((r) => r.json());
        const fId = ses?.data?.session?.user?.firmId;
        if (fId) {
          const res = await fetch(`/api/firms/${fId}/clients?ts=${Date.now()}`, { cache: "no-store" }).then((r) => r.json());
          setClients(res?.data?.clients?.map((c: any) => ({ id: c.id, name: c.name })) ?? []);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Preselect client from query string if present
  useEffect(() => {
    if (clientIdFromQuery && !clientId) {
      setValue("step1.clientId", clientIdFromQuery);
    }
  }, [clientIdFromQuery, clientId, setValue]);

  return (
    <div className="space-y-2">
      <Label>Client</Label>
      <Select
        value={clientId ?? ""}
        onValueChange={(v) => {
          if (v === "__new__") setValue("step1.clientId", null);
          else setValue("step1.clientId", v);
        }}
      >
        <SelectTrigger>
          <SelectValue placeholder={loading ? "Loading clients..." : "Select client or create new"} />
        </SelectTrigger>
        <SelectContent>
          {clients.map((c) => (
            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
          ))}
          <SelectItem value="__new__">Create New Client…</SelectItem>
        </SelectContent>
      </Select>

      {clientId == null ? (
        <Field label="New Client Name">
          <Input value={newClientName ?? ""} onChange={(e) => setValue("step1.newClientName", e.target.value)} />
        </Field>
      ) : null}
    </div>
  );
}

function Step2() {
  const { register } = useFormContextSafe();
  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <h2 className="font-medium">Buyer</h2>
        <Field label="Name"><Input {...register("step2.buyer.name")} /></Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Email"><Input {...register("step2.buyer.email")} /></Field>
          <Field label="Phone"><Input {...register("step2.buyer.phone")} /></Field>
          <Field label="Website"><Input {...register("step2.buyer.website")} /></Field>
          <Field label="Attn:"><Input {...register("step2.buyer.attention")} /></Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Street"><Input {...register("step2.buyer.mailingAddress.street")} /></Field>
          <Field label="City"><Input {...register("step2.buyer.mailingAddress.city")} /></Field>
          <Field label="State"><Controller name="step2.buyer.mailingAddress.state" render={({ field }) => (<StateSelect value={field.value as any} onChange={field.onChange} />)} /></Field>
          <Field label="ZIP"><Input {...register("step2.buyer.mailingAddress.zip")} /></Field>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-medium">Seller</h2>
        <Field label="Name"><Input {...register("step2.seller.name")} /></Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Email"><Input {...register("step2.seller.email")} /></Field>
          <Field label="Phone"><Input {...register("step2.seller.phone")} /></Field>
          <Field label="Website"><Input {...register("step2.seller.website")} /></Field>
          <Field label="Attn:"><Input {...register("step2.seller.attention")} /></Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Street"><Input {...register("step2.seller.mailingAddress.street")} /></Field>
          <Field label="City"><Input {...register("step2.seller.mailingAddress.city")} /></Field>
          <Field label="State"><Controller name="step2.seller.mailingAddress.state" render={({ field }) => (<StateSelect value={field.value as any} onChange={field.onChange} />)} /></Field>
          <Field label="ZIP"><Input {...register("step2.seller.mailingAddress.zip")} /></Field>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-medium">Attorneys</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Buyer Attorney Name"><Input {...register("step2.buyerAttorney.name")} /></Field>
          <Field label="Seller Attorney Name"><Input {...register("step2.sellerAttorney.name")} /></Field>
          <Field label="Buyer Atty Email"><Input {...register("step2.buyerAttorney.email")} /></Field>
          <Field label="Seller Atty Email"><Input {...register("step2.sellerAttorney.email")} /></Field>
          <Field label="Buyer Atty Phone"><Input {...register("step2.buyerAttorney.phone")} /></Field>
          <Field label="Seller Atty Phone"><Input {...register("step2.sellerAttorney.phone")} /></Field>
          <Field label="Buyer Atty Attn:"><Input {...register("step2.buyerAttorney.attention")} /></Field>
          <Field label="Seller Atty Attn:"><Input {...register("step2.sellerAttorney.attention")} /></Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Buyer Atty Street"><Input {...register("step2.buyerAttorney.mailingAddress.street")} /></Field>
          <Field label="Seller Atty Street"><Input {...register("step2.sellerAttorney.mailingAddress.street")} /></Field>
          <Field label="Buyer Atty City"><Input {...register("step2.buyerAttorney.mailingAddress.city")} /></Field>
          <Field label="Seller Atty City"><Input {...register("step2.sellerAttorney.mailingAddress.city")} /></Field>
          <Field label="Buyer Atty State"><Controller name="step2.buyerAttorney.mailingAddress.state" render={({ field }) => (<StateSelect value={field.value as any} onChange={field.onChange} />)} /></Field>
          <Field label="Seller Atty State"><Controller name="step2.sellerAttorney.mailingAddress.state" render={({ field }) => (<StateSelect value={field.value as any} onChange={field.onChange} />)} /></Field>
          <Field label="Buyer Atty ZIP"><Input {...register("step2.buyerAttorney.mailingAddress.zip")} /></Field>
          <Field label="Seller Atty ZIP"><Input {...register("step2.sellerAttorney.mailingAddress.zip")} /></Field>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-medium">Brokers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Buyer Broker Name"><Input {...register("step2.buyerBroker.name")} /></Field>
          <Field label="Seller Broker Name"><Input {...register("step2.sellerBroker.name")} /></Field>
          <Field label="Buyer Broker Email"><Input {...register("step2.buyerBroker.email")} /></Field>
          <Field label="Seller Broker Email"><Input {...register("step2.sellerBroker.email")} /></Field>
          <Field label="Buyer Broker Phone"><Input {...register("step2.buyerBroker.phone")} /></Field>
          <Field label="Seller Broker Phone"><Input {...register("step2.sellerBroker.phone")} /></Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Buyer Broker Street"><Input {...register("step2.buyerBroker.mailingAddress.street")} /></Field>
          <Field label="Seller Broker Street"><Input {...register("step2.sellerBroker.mailingAddress.street")} /></Field>
          <Field label="Buyer Broker City"><Input {...register("step2.buyerBroker.mailingAddress.city")} /></Field>
          <Field label="Seller Broker City"><Input {...register("step2.sellerBroker.mailingAddress.city")} /></Field>
          <Field label="Buyer Broker State"><Controller name="step2.buyerBroker.mailingAddress.state" render={({ field }) => (<StateSelect value={field.value as any} onChange={field.onChange} />)} /></Field>
          <Field label="Seller Broker State"><Controller name="step2.sellerBroker.mailingAddress.state" render={({ field }) => (<StateSelect value={field.value as any} onChange={field.onChange} />)} /></Field>
          <Field label="Buyer Broker ZIP"><Input {...register("step2.buyerBroker.mailingAddress.zip")} /></Field>
          <Field label="Seller Broker ZIP"><Input {...register("step2.sellerBroker.mailingAddress.zip")} /></Field>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-medium">Lender & Escrow</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Lender Name"><Input {...register("step2.lender.name")} /></Field>
          <Field label="Escrow Agent Name"><Input {...register("step2.escrowAgent.name")} /></Field>
          <Field label="Lender Email"><Input {...register("step2.lender.email")} /></Field>
          <Field label="Escrow Email"><Input {...register("step2.escrowAgent.email")} /></Field>
          <Field label="Lender Phone"><Input {...register("step2.lender.phone")} /></Field>
          <Field label="Escrow Phone"><Input {...register("step2.escrowAgent.phone")} /></Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Lender Street"><Input {...register("step2.lender.mailingAddress.street")} /></Field>
          <Field label="Escrow Street"><Input {...register("step2.escrowAgent.mailingAddress.street")} /></Field>
          <Field label="Lender City"><Input {...register("step2.lender.mailingAddress.city")} /></Field>
          <Field label="Escrow City"><Input {...register("step2.escrowAgent.mailingAddress.city")} /></Field>
          <Field label="Lender State"><Controller name="step2.lender.mailingAddress.state" render={({ field }) => (<StateSelect value={field.value as any} onChange={field.onChange} />)} /></Field>
          <Field label="Escrow State"><Controller name="step2.escrowAgent.mailingAddress.state" render={({ field }) => (<StateSelect value={field.value as any} onChange={field.onChange} />)} /></Field>
          <Field label="Lender ZIP"><Input {...register("step2.lender.mailingAddress.zip")} /></Field>
          <Field label="Escrow ZIP"><Input {...register("step2.escrowAgent.mailingAddress.zip")} /></Field>
        </div>
      </section>
    </div>
  );
}

function Step3({ control, register }: any) {
  const deposits = useFieldArray({ control, name: "step3.deposits" });
  const allocs = useFieldArray({ control, name: "step3.costAllocationsPairs" });

  return (
    <div className="space-y-6">
      <Field label="Purchase Price">
        <Controller
          name="step3.purchasePrice"
          control={control}
          render={({ field }) => (
            <Input
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              value={field.value ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                const num = v === "" ? undefined : Number(v.replace(/[, ]+/g, ""));
                field.onChange(Number.isFinite(num as number) ? num : undefined);
              }}
            />
          )}
        />
      </Field>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Deposits</h2>
          <Button type="button" variant="outline" onClick={() => deposits.append({ amount: 0, dueDate: undefined })}>
            Add Deposit
          </Button>
        </div>
        <div className="space-y-3">
          {deposits.fields.map((f, i) => (
            <div key={f.id} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
              <Field label="Amount">
                <Input type="number" step="0.01" {...register(`step3.deposits.${i}.amount` as const, { valueAsNumber: true })} />
              </Field>
              <Field label="Due Date">
                <Controller
                  name={`step3.deposits.${i}.dueDate` as const}
                  control={control}
                  render={({ field }) => (
                    <DatePicker value={field.value ? new Date(field.value as any) : null} onChange={field.onChange} businessDaysOnly />
                  )}
                />
              </Field>
              <Button type="button" variant="ghost" onClick={() => deposits.remove(i)}>Remove</Button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Cost Allocations</h2>
          <Button type="button" variant="outline" onClick={() => allocs.append({ key: "", value: 0 })}>
            Add Allocation
          </Button>
        </div>
        <div className="space-y-3">
          {allocs.fields.map((f, i) => (
            <div key={f.id} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
              <Field label="Key">
                <Input {...register(`step3.costAllocationsPairs.${i}.key` as const)} />
              </Field>
              <Field label="Value">
                <Input type="number" step="0.01" {...register(`step3.costAllocationsPairs.${i}.value` as const, { valueAsNumber: true })} />
              </Field>
              <Button type="button" variant="ghost" onClick={() => allocs.remove(i)}>Remove</Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Step4() {
  const { setValue, watch, register, control } = useFormContextSafe();
  const step4 = watch("step4");

  const critical = useMemo(() => {
    if (!step4?.effectiveDate) return {} as any;
    try {
      return calculateCriticalDates({
        effectiveDate: new Date(step4.effectiveDate),
        titleReviewDays: step4.titleReviewDays ?? null,
        feasibilityDays: step4.feasibilityDays ?? null,
        entitlementDays: step4.entitlementDays ?? null,
        closingDays: step4.closingDays ?? null,
      }) as any;
    } catch {
      return {} as any;
    }
  }, [
    step4?.effectiveDate,
    step4?.titleReviewDays,
    step4?.feasibilityDays,
    step4?.entitlementDays,
    step4?.closingDays,
  ]);

  return (
    <div className="space-y-4">
      <Field label="Effective Date">
        <DatePicker value={step4?.effectiveDate ? new Date(step4.effectiveDate) : null} onChange={(d) => setValue("step4.effectiveDate", d ?? undefined)} businessDaysOnly />
      </Field>
      <Field label="Escrow Opening Date">
        <DatePicker value={step4?.escrowOpeningDate ? new Date(step4.escrowOpeningDate) : null} onChange={(d) => setValue("step4.escrowOpeningDate", d ?? undefined)} businessDaysOnly />
      </Field>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Title Review (business days)"><Input type="number" {...register("step4.titleReviewDays", { valueAsNumber: true })} /></Field>
        <Field label="Feasibility (business days)"><Input type="number" {...register("step4.feasibilityDays", { valueAsNumber: true })} /></Field>
        <Field label="Entitlement (business days)"><Input type="number" {...register("step4.entitlementDays", { valueAsNumber: true })} /></Field>
        <Field label="Closing (business days)"><Input type="number" {...register("step4.closingDays", { valueAsNumber: true })} /></Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Title Review Deadline">
          <DatePicker value={critical?.titleReviewDeadline ?? (step4?.titleReviewDeadline ? new Date(step4.titleReviewDeadline) : null)} onChange={(d) => setValue("step4.titleReviewDeadline", d ?? undefined)} businessDaysOnly />
        </Field>
        <Field label="Feasibility Period End">
          <DatePicker value={critical?.feasibilityPeriodEnd ?? (step4?.feasibilityPeriodEnd ? new Date(step4.feasibilityPeriodEnd) : null)} onChange={(d) => setValue("step4.feasibilityPeriodEnd", d ?? undefined)} businessDaysOnly />
        </Field>
        <Field label="Entitlement Period End">
          <DatePicker value={critical?.entitlementPeriodEnd ?? (step4?.entitlementPeriodEnd ? new Date(step4.entitlementPeriodEnd) : null)} onChange={(d) => setValue("step4.entitlementPeriodEnd", d ?? undefined)} businessDaysOnly />
        </Field>
        <Field label="Closing Date">
          <DatePicker value={critical?.closingDate ?? (step4?.closingDate ? new Date(step4.closingDate) : null)} onChange={(d) => setValue("step4.closingDate", d ?? undefined)} businessDaysOnly />
        </Field>
      </div>

      <ExtensionsList control={control} register={register} />
    </div>
  );
}

function ExtensionsList({ control, register }: any) {
  const ext = useFieldArray({ control, name: "step4.extensions" });
  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="font-medium">Extensions</h2>
        <Button type="button" variant="outline" onClick={() => ext.append({ name: "", days: 0, fee: 0 })}>
          Add Extension
        </Button>
      </div>
      <div className="space-y-3">
        {ext.fields.map((f, i) => (
          <div key={f.id} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
            <Field label="Name"><Input {...register(`step4.extensions.${i}.name` as const)} /></Field>
            <Field label="Days"><Input type="number" {...register(`step4.extensions.${i}.days` as const, { valueAsNumber: true })} /></Field>
            <Field label="Fee"><Input type="number" step="0.01" {...register(`step4.extensions.${i}.fee` as const, { valueAsNumber: true })} /></Field>
            <Button type="button" variant="ghost" onClick={() => ext.remove(i)}>Remove</Button>
          </div>
        ))}
      </div>
    </section>
  );
}

function useFormContextSafe() {
  const ctx = useFormContext<DealCreateInput>();
  return { ...ctx, Controller };
}
