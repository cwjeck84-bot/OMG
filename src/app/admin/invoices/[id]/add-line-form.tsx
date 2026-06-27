"use client";

import { useRef } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { type ActionResult, fieldError } from "@/lib/forms";
import { addInvoiceItem } from "./actions";
import { Plus } from "lucide-react";

export function AddLineForm({ invoiceId }: { invoiceId: string }) {
  const [state, action] = useFormState<ActionResult, FormData>(addInvoiceItem, { ok: true });
  const fe = state.ok ? undefined : state.fieldErrors;
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the inputs after a successful add.
  if (state.ok && state.data) formRef.current?.reset();

  return (
    <form ref={formRef} action={action} className="space-y-3 px-6 py-4">
      <input type="hidden" name="invoiceId" value={invoiceId} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_5rem_8rem_auto] sm:items-end">
        <div>
          <label htmlFor="description" className="mb-1 block text-[10px] uppercase tracking-wider text-ink-dim">
            Description
          </label>
          <Input id="description" name="description" placeholder="Labour charge" required />
          {fieldError(fe, "description") && (
            <p className="mt-1 text-xs text-red-300">{fieldError(fe, "description")}</p>
          )}
        </div>
        <div>
          <label htmlFor="quantity" className="mb-1 block text-[10px] uppercase tracking-wider text-ink-dim">
            Qty
          </label>
          <Input id="quantity" name="quantity" type="number" min={1} step={1} defaultValue={1} required />
          {fieldError(fe, "quantity") && (
            <p className="mt-1 text-xs text-red-300">{fieldError(fe, "quantity")}</p>
          )}
        </div>
        <div>
          <label htmlFor="unitPrice" className="mb-1 block text-[10px] uppercase tracking-wider text-ink-dim">
            Unit price (RM)
          </label>
          <Input id="unitPrice" name="unitPrice" type="number" min={0} step="0.01" placeholder="0.00" required />
          {fieldError(fe, "unitPrice") && (
            <p className="mt-1 text-xs text-red-300">{fieldError(fe, "unitPrice")}</p>
          )}
        </div>
        <Submit />
      </div>
      {!state.ok && state.error && <p className="text-xs text-red-300">{state.error}</p>}
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="whitespace-nowrap">
      <Plus className="h-4 w-4" />
      {pending ? "Adding…" : "Add line"}
    </Button>
  );
}
