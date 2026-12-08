import { NextResponse } from "next/server";
import {
  mapDbProfile,
  requireAdmin,
  type DbProfileRow,
} from "@/lib/server/mappers";
import type { UserRole, UserStatus } from "@/types";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const body = (await request.json()) as {
      name?: string;
      username?: string;
      role?: UserRole;
      status?: UserStatus;
    };

    const { data, error } = await auth.supabase
      .from("profiles")
      .update({
        name: (body.name ?? "").trim(),
        username: (body.username ?? "").trim(),
        role: body.role === "Admin" ? "Admin" : "Kasir",
        status: body.status === "Aktif" ? "Aktif" : "Nonaktif",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("id, name, username, role, status, last_login")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Gagal memperbarui pengguna." },
        { status: 500 }
      );
    }

    return NextResponse.json({ user: mapDbProfile(data as DbProfileRow) });
  } catch {
    return NextResponse.json(
      { error: "Payload pengguna tidak valid." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await params;
  if (id === auth.profile.id) {
    return NextResponse.json(
      { error: "Anda tidak dapat menghapus akun yang sedang digunakan." },
      { status: 400 }
    );
  }

  const { error } = await auth.supabase.from("profiles").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
