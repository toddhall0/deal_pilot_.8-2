import { z } from "zod";

export const AddressSchema = z.object({
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(2).max(2),
  county: z.string().optional().nullable(),
  zip: z.string().min(5).max(10),
});

export const PartySchema = z.object({
  name: z.string().min(1),
  attention: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  website: z.string().url().optional().nullable(),
  mailingAddress: z
    .object({
      street: z.string().optional().nullable(),
      city: z.string().optional().nullable(),
      state: z.string().length(2).optional().nullable(),
      zip: z.string().optional().nullable(),
    })
    .optional()
    .nullable(),
  isClient: z.boolean().optional().default(false),
});

export const Step1Schema = z.object({
  clientId: z.string().optional().nullable(),
  newClientName: z.string().optional().nullable(),
  dealName: z.string().min(1),
  propertyAddress: AddressSchema,
});

export const Step2Schema = z.object({
  buyer: PartySchema,
  seller: PartySchema,
  buyerAttorney: PartySchema.optional().nullable(),
  sellerAttorney: PartySchema.optional().nullable(),
  buyerBroker: PartySchema.optional().nullable(),
  sellerBroker: PartySchema.optional().nullable(),
  lender: PartySchema.optional().nullable(),
  escrowAgent: PartySchema.optional().nullable(),
});

export const DepositSchema = z.object({ amount: z.coerce.number().nonnegative(), dueDate: z.coerce.date().optional().nullable() });

export const Step3Schema = z.object({
  purchasePrice: z.coerce.number().positive(),
  deposits: z.array(DepositSchema).default([]),
  // UI will manage pairs; submission will transform to record
  costAllocationsPairs: z
    .array(z.object({ key: z.string().min(1), value: z.coerce.number().nonnegative() }))
    .default([]),
  commissions: z.record(z.string(), z.coerce.number()).default({}),
});

export const Step4Schema = z.object({
  effectiveDate: z.coerce.date(),
  escrowOpeningDate: z.coerce.date(),
  titleReviewDeadline: z.coerce.date().optional().nullable(),
  feasibilityPeriodEnd: z.coerce.date().optional().nullable(),
  entitlementPeriodEnd: z.coerce.date().optional().nullable(),
  closingDate: z.coerce.date().optional().nullable(),
  // Day offsets (business days) to compute derived dates from effectiveDate
  titleReviewDays: z.coerce.number().int().positive().optional().nullable(),
  feasibilityDays: z.coerce.number().int().positive().optional().nullable(),
  entitlementDays: z.coerce.number().int().positive().optional().nullable(),
  closingDays: z.coerce.number().int().positive().optional().nullable(),
  extensions: z.array(
    z.object({ name: z.string(), days: z.number().positive(), fee: z.coerce.number().nonnegative().optional().nullable() })
  ).default([]),
});

export const DealCreateSchema = z.object({
  step1: Step1Schema,
  step2: Step2Schema,
  step3: Step3Schema,
  step4: Step4Schema,
});

export type DealCreateInput = z.infer<typeof DealCreateSchema>;
