import { supabase } from "../lib/supabase";

export async function getUsers() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .eq("role", "user")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getServices() {
  const { data, error } = await supabase
    .from("services")
    .select("id, title, description, category, icon, color")
    .order("id");
  if (error) throw error;
  return data;
}

export async function deleteOwnAccount() {
  // No user ID is supplied. The database takes it from the signed-in session.
  const { error } = await supabase.rpc("delete_own_account");
  if (error) throw error;
}
