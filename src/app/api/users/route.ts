import { NextResponse } from "next/server";
import {
  createAdminClient,
  mapDbProfile,
  requireAdmin,
  type DbProfileRow,
} from "@/lib/server/mappers";
import type { UserRole, UserStatus } from "@/types";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const { data, error } = await auth.supabase
    .from("profiles")
    .select("id, name, username, role, status, last_login")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Gagal memuat daftar pengguna." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    users: ((data ?? []) as DbProfileRow[]).map(mapDbProfile),
  });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as {
      name?: string;
      username?: string;
      password?: string;
      role?: UserRole;
      status?: UserStatus;
    };

    const name = (body.name ?? "").trim();
    const cleanUsername = (body.username ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const role: UserRole = body.role === "Admin" ? "Admin" : "Kasir";
    const status: UserStatus =
      body.status === "Nonaktif" ? "Nonaktif" : "Aktif";

    if (!name || !cleanUsername) {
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

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password minimal 8 karakter." },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();
    if (!adminClient) {
      return NextResponse.json(
        { error: "Konfigurasi server admin belum lengkap." },
        { status: 500 }
      );
    }

    const { data: existing } = await auth.supabase
      .from("profiles")
      .select("id")
      .ilike("username", cleanUsername)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "Username sudah digunakan." },
        { status: 409 }
      );
    }

    const email = cleanUsername.includes("@")
      ? cleanUsername
      : `${cleanUsername}@segaria.com`;

    const { data: created, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: { role },
        user_metadata: { name, username: cleanUsername },
        ban_duration: status === "Nonaktif" ? "876000h" : "none",
      });

    if (createError || !created.user) {
      return NextResponse.json(
        { error: "Gagal membuat akun pengguna baru." },
        { status: 400 }
      );
    }

    const { data: profileRow, error: profileError } = await auth.supabase
      .from("profiles")
      .insert({
        id: created.user.id,
        name,
        username: cleanUsername,
        role,
        status,
      })
      .select("id, name, username, role, status, last_login")
      .single();

    if (profileError || !profileRow) {
      await adminClient.auth.admin.deleteUser(created.user.id);
      return NextResponse.json(
        { error: "Gagal menyimpan profil pengguna." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { user: mapDbProfile(profileRow as DbProfileRow) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Data pengguna tidak valid." },
      { status: 400 }
    );
  }
}
