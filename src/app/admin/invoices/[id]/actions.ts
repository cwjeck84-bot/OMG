"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { parseForm, type ActionResult } from "@/lib/forms";

const addSchema = z.object({
  invoiceId: z.string().min(1),
  description: z.string().trim().min(1, "Description is required").max(200),
  quantity: z.coerce.number().int().min(1, "Qty must be at least 1").max(100000),
  unitPrice: z.coerce.number().min(0, "Cannot be negative").max(10_000_000),
});

const deleteSchema = z.object({
  invoiceId: z.string().min(1),
  itemId: z.string().min(1),
});

// Round to 2 decimal places (MYR sen).
const round2 = (n: number) => Math.round(n * 100) / 100;

// An invoice can be edited only while it is unpaid with nothing collected yet.
// Once a payment lands (PARTIAL/PAID) or it is voided, the lines are frozen.
function assertEditable(inv: { status: string; amountPaid: Prisma.Decimal }) {
  if (inv.status === "PAID" || inv.status === "VOID") {
    throw new Error(`Invoice is ${inv.status.toLowerCase()} and can no longer be edited.`);
  }
  if (Number(inv.amountPaid) > 0) {
    throw new Error("Invoice already has a payment applied; lines are locked.");
  }
}

// Recompute subtotal / SST / total from the current line items.
async function recalcTotals(tx: Prisma.TransactionClient, invoiceId: string) {
  const items = await tx.invoiceItem.findMany({ where: { invoiceId } });
  let subtotal = 0;
  let taxTotal = 0;
  for (const it of items) {
    const line = Number(it.lineTotal);
    subtotal += line;
    taxTotal += line * (Number(it.sstRate) / 100);
  }
  subtotal = round2(subtotal);
  taxTotal = round2(taxTotal);
  await tx.invoice.update({
    where: { id: invoiceId },
    data: { subtotal, taxTotal, total: round2(subtotal + taxTotal) },
  });
}

export async function addInvoiceItem(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = parseForm(addSchema, formData);
  if (!parsed.success) return parsed.result;
  const { invoiceId, description, quantity, unitPrice } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const inv = await tx.invoice.findUnique({
        where: { id: invoiceId },
        select: { status: true, amountPaid: true },
      });
      if (!inv) throw new Error("Invoice not found.");
      assertEditable(inv);

      await tx.invoiceItem.create({
        data: {
          invoiceId,
          partId: null, // manual line (labour, charges, etc.)
          description,
          quantity,
          unitPrice,
          sstRate: 0,
          lineTotal: round2(quantity * unitPrice),
        },
      });
      await recalcTotals(tx, invoiceId);
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      return { ok: false, error: `Database error: ${e.code}` };
    }
    if (e instanceof Error) return { ok: false, error: e.message };
    return { ok: false, error: "Failed to add line." };
  }

  revalidatePath(`/admin/invoices/${invoiceId}`);
  return { ok: true, data: { added: true } };
}

export async function deleteInvoiceItem(formData: FormData): Promise<void> {
  const parsed = parseForm(deleteSchema, formData);
  if (!parsed.success) return;
  const { invoiceId, itemId } = parsed.data;

  await prisma.$transaction(async (tx) => {
    const inv = await tx.invoice.findUnique({
      where: { id: invoiceId },
      select: { status: true, amountPaid: true },
    });
    if (!inv) throw new Error("Invoice not found.");
    assertEditable(inv);
    await tx.invoiceItem.delete({ where: { id: itemId } });
    await recalcTotals(tx, invoiceId);
  });

  revalidatePath(`/admin/invoices/${invoiceId}`);
}
