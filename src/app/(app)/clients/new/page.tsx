"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { StateSelect } from "@/components/shared/StateSelect";

type ClientForm = {
  name: string;
  primaryContactName?: string;
  primaryContactEmail?: string;
  primaryContactPhone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
  };
};

export default function NewClientPage() {
  const router = useRouter();
  const { register, handleSubmit, control } = useForm<ClientForm>({
    defaultValues: { address: {} },
    mode: "onChange",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(data: ClientForm) {
    setSubmitting(true);
    setError(null);
    try {
      const sesRes = await fetch("/api/auth/refresh", { method: "POST", cache: "no-store" });
      let ses: any = null;
      try {
        const sesText = await sesRes.text();
        ses = sesText ? JSON.parse(sesText) : null;
      } catch {
        ses = null;
      }
      const firmId = ses?.data?.session?.user?.firmId as string | undefined;
      if (!firmId) {
        setError("No firm detected in session.");
        setSubmitting(false);
        return;
      }
      const res = await fetch(`/api/firms/${firmId}/clients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          primaryContactName: data.primaryContactName ?? null,
          primaryContactEmail: data.primaryContactEmail ?? null,
          primaryContactPhone: data.primaryContactPhone ?? null,
          address: data.address ?? null,
        }),
      });

      let json: any = null;
      try {
        const text = await res.text();
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }

      if (!res.ok || !json?.success) {
        setError(json?.error ?? `Failed to create client (status ${res.status}).`);
        setSubmitting(false);
        return;
      }
      router.push("/clients");
    } catch (e) {
      setError("Unexpected error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">New Client</h1>
      {error ? <div className="text-red-600 text-sm">{error}</div> : null}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Name</Label>
            <Input {...register("name", { required: true })} />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Primary Contact</Label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input {...register("primaryContactName")} placeholder="Name" />
            <Input {...register("primaryContactEmail")} placeholder="Email" />
            <Input {...register("primaryContactPhone")} placeholder="Phone" />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Mailing Address</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input {...register("address.street")} placeholder="Street" />
            <Input {...register("address.city")} placeholder="City" />
            <Controller
              control={control}
              name="address.state"
              render={({ field }) => <StateSelect value={field.value} onChange={field.onChange} />}
            />
            <Input {...register("address.zip")} placeholder="ZIP" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Create Client"}</Button>
          <Button type="button" variant="outline" onClick={() => router.push("/clients")}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}


