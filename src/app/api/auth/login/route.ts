import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapDbProfile, type DbProfileRow } from "@/lib/server/mappers";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      password?: string;
    };

    const trimmed = (body.identifier ?? "").trim();
    const password = body.password ?? "";

    if (!trimmed || !password) {
      return NextResponse.json(
        { error: "Email/username dan password wajib diisi." },
        { status: 400 }
      );
    }

    const email = trimmed.includes("@")
      ? trimmed.toLowerCase()
      : `${trimmed.toLowerCase()}@segaria.com`;

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: "Email/username atau password salah." },
        { status: 401 }
      );
    }

    const { data: profileRow, error: profileError } = await supabase
      .from("profiles")
      .select("id, name, username, role, status, last_login")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profileRow) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Profil staf tidak ditemukan. Hubungi Admin/Pemilik." },
        { status: 403 }
      );
    }

    if (profileRow.status !== "Aktif") {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Akun Anda sedang dinonaktifkan. Hubungi Admin/Pemilik." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      user: mapDbProfile(profileRow as DbProfileRow),
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server saat login." },
      { status: 500 }
    );
  }
}
