import { NextResponse } from "next/server";
import {
  mapDbProfile,
  requireActiveStaff,
  type DbProfileRow,
} from "@/lib/server/mappers";

export async function GET() {
  const auth = await requireActiveStaff();
  if (auth.errorResponse) return auth.errorResponse;

  const { data, error } = await auth.supabase
    .from("profiles")
    .select("id, name, username, role, status, last_login")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    users: ((data ?? []) as DbProfileRow[]).map(mapDbProfile),
  });
}
