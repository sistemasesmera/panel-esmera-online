"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/require-role";
import { upsertMonthlyCost } from "@/lib/data/reports.repository";

export async function saveMonthlyCostAction(
  year: number,
  month: number,
  amount: number
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireRole("administracion");
    if (isNaN(year) || isNaN(month) || isNaN(amount) || amount < 0) {
      return { ok: false, error: "Datos inválidos" };
    }
    await upsertMonthlyCost(year, month, amount);
    revalidatePath("/reports");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Error desconocido" };
  }
}
