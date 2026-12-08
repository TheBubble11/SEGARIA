import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import {
  mapDbProfile,
  requireActiveStaff,
  requireAdmin,
  type DbProfileRow,
} from "@/lib/server/mappers";
import type { UserRole, UserStatus } from "@/types";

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

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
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

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const secretKey =
      process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

    let newUserId: string | null = null;

    if (secretKey) {
      const adminClient = createSupabaseClient(supabaseUrl, secretKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { data: created, error: createError } =
        await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          app_metadata: { role },
          user_metadata: { name, username: cleanUsername },
        });

      if (createError || !created.user) {
        return NextResponse.json(
          {
            error:
              createError?.message ?? "Gagal membuat akun di Supabase Auth.",
          },
          { status: 400 }
        );
      }
      newUserId = created.user.id;
    } else {
      const anonClient = createSupabaseClient(
        supabaseUrl,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        { auth: { autoRefreshToken: false, persistSession: false } }
      );
      const { data: signedUp, error: signUpError } =
        await anonClient.auth.signUp({ email, password });

      if (signUpError || !signedUp.user) {
        return NextResponse.json(
          {
            error:
              signUpError?.message ?? "Gagal mendaftarkan akun pengguna baru.",
          },
          { status: 400 }
        );
      }
      newUserId = signedUp.user.id;
    }

    const { data: profileRow, error: profileError } = await auth.supabase
      .from("profiles")
      .insert({
        id: newUserId,
        name,
        username: cleanUsername,
        role,
        status,
      })
      .select("id, name, username, role, status, last_login")
      .single();

    if (profileError || !profileRow) {
      return NextResponse.json(
        { error: profileError?.message ?? "Gagal menyimpan profil pengguna." },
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
