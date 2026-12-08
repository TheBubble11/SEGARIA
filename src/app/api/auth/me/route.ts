import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapDbProfile, type DbProfileRow } from "@/lib/server/mappers";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ user: null });
    }

    const { data: profileRow } = await supabase
      .from("profiles")
      .select("id, name, username, role, status, last_login")
      .eq("id", user.id)
      .single();

    if (!profileRow || profileRow.status !== "Aktif") {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: mapDbProfile(profileRow as DbProfileRow),
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
