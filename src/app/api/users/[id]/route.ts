import { NextResponse } from "next/server";
import {
  createAdminClient,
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

    const cleanName = (body.name ?? "").trim();
    const cleanUsername = (body.username ?? "").trim().toLowerCase();
    const nextRole: UserRole = body.role === "Admin" ? "Admin" : "Kasir";
    const nextStatus: UserStatus =
      body.status === "Aktif" ? "Aktif" : "Nonaktif";

    if (!cleanName || !cleanUsername) {
      return NextResponse.json(
        { error: "Nama lengkap dan username wajib diisi." },
        { status: 400 }
      );
    }

    if (/\s/.test(cleanUsername)) {
      return NextResponse.json(
        { error: "Username tidak boleh mengandung spasi." },
        { status: 400 }
      );
    }

    const { data: duplicateUser } = await auth.supabase
      .from("profiles")
      .select("id")
      .ilike("username", cleanUsername)
      .neq("id", id)
      .maybeSingle();

    if (duplicateUser) {
      return NextResponse.json(
        { error: "Username sudah digunakan." },
        { status: 409 }
      );
    }

    const { data, error } = await auth.supabase
      .from("profiles")
      .update({
        name: cleanName,
        username: cleanUsername,
        role: nextRole,
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("id, name, username, role, status, last_login")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Gagal memperbarui pengguna." },
        { status: 500 }
      );
    }

    const adminClient = createAdminClient();
    if (adminClient) {
      await adminClient.auth.admin.updateUserById(id, {
        app_metadata: { role: nextRole },
        user_metadata: { name: cleanName, username: cleanUsername },
        ban_duration: nextStatus === "Nonaktif" ? "876000h" : "none",
      });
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
    return NextResponse.json(
      { error: "Gagal menghapus pengguna." },
      { status: 500 }
    );
  }

  const adminClient = createAdminClient();
  if (adminClient) {
    await adminClient.auth.admin.deleteUser(id);
  }

  return NextResponse.json({ ok: true });
}
