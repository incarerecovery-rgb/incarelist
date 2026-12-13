"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";
import { normalizeUrl } from "@/lib/normalize-url";

const LOCKABLE_FIELDS = ["name", "phone", "address", "zip", "website", "hidden"] as const;

async function requireAdmin() {
  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!isAdminEmail(user?.email)) throw new Error("Not authorized.");
  const admin = createAdminClient();
  if (!admin) throw new Error("Admin client is not configured.");
  return admin;
}

// Saves an admin edit to any directory listing, claimed or not. Goes
// through the database function admin_update_provider, the only path
// allowed to change fields that are locked.
export async function adminSaveProvider(formData: FormData) {
  const admin = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const field = (k: string) => String(formData.get(k) ?? "").trim();
  const locked = formData
    .getAll("locked")
    .map(String)
    .filter((f) => (LOCKABLE_FIELDS as readonly string[]).includes(f));

  const { error } = await admin.rpc("admin_update_provider", {
    p_id: id,
    p_name: field("name"),
    p_phone: field("phone"),
    p_address: field("address"),
    p_zip: field("zip"),
    p_website: normalizeUrl(field("website")),
    p_hidden: formData.get("hidden") === "on",
    p_locked: locked,
    p_note: field("adminNote"),
  });

  if (error) {
    redirect(`/admin/directory/${id}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  redirect(`/admin/directory/${id}?saved=1`);
}
