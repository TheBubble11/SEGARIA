import { NextResponse } from "next/server";
import {
  createClient as createSupabaseClient,
  type SupabaseClient,
} from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { mapDbProfile, type DbProfileRow } from "@/lib/server/mappers";
import {
  validateLoginInput,
  type LoginApiResponse,
} from "@/lib/auth-validation";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";

const LOGIN_RATE_LIMIT = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 menit

async function checkAccountExists(
  supabase: SupabaseClient,
  email: string,
  identifier: string,
  usernameCandidate: string
): Promise<boolean | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && secretKey) {
    const adminClient = createSupabaseClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const perPage = 200;
    for (let page = 1; page <= 10; page += 1) {
      const { data: listData, error: listError } =
        await adminClient.auth.admin.listUsers({ page, perPage });

      if (listError || !listData) {
        break;
      }

      const matchedAuthUser = listData.users.some(
        (u) => u.email?.toLowerCase() === email
      );
      if (matchedAuthUser) {
        return true;
      }

      if (listData.users.length < perPage) {
        return false;
      }
    }

    const normalizedIdentifier = identifier.toLowerCase();
    const candidates =
      usernameCandidate === normalizedIdentifier
        ? [usernameCandidate]
        : [usernameCandidate, normalizedIdentifier];

    for (const candidate of candidates) {
      const { data: profileRow, error: profileErr } = await adminClient
        .from("profiles")
        .select("id")
        .ilike("username", candidate)
        .limit(1)
        .maybeSingle();

      if (!profileErr && profileRow) {
        return true;
      }
      if (profileErr) {
        return null;
      }
    }

    return false;
  }

  const { data: rpcExists, error: rpcError } = await supabase.rpc(
    "check_login_identifier",
    {
      p_email: email,
      p_username: usernameCandidate,
    }
  );
  if (!rpcError && typeof rpcExists === "boolean") {
    return rpcExists;
  }

  const { data: publicProfile, error: publicProfileError } = await supabase
    .from("profiles")
    .select("id")
    .ilike("username", usernameCandidate)
    .limit(1)
    .maybeSingle();

  if (!publicProfileError && publicProfile) {
    return true;
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const ipLimit = checkRateLimit(
      `login:ip:${clientIp}`,
      LOGIN_RATE_LIMIT * 2,
      LOGIN_WINDOW_MS
    );
    if (!ipLimit.allowed) {
      const payload: LoginApiResponse = {
        code: "RATE_LIMITED",
        error: `Terlalu banyak percobaan login. Coba lagi dalam ${ipLimit.retryAfterSeconds} detik.`,
      };
      return NextResponse.json(payload, {
        status: 429,
        headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
      });
    }

    const body = (await request.json()) as {
      identifier?: string;
      password?: string;
    };

    const validation = validateLoginInput(body.identifier, body.password);
    if (!validation.ok) {
      const payload: LoginApiResponse = {
        code: validation.code,
        error: validation.error,
      };
      return NextResponse.json(payload, { status: 400 });
    }

    const { identifier, email, usernameCandidate } = validation;
    const password = body.password ?? "";

    const accountLimit = checkRateLimit(
      `login:acct:${clientIp}:${email}`,
      LOGIN_RATE_LIMIT,
      LOGIN_WINDOW_MS
    );
    if (!accountLimit.allowed) {
      const payload: LoginApiResponse = {
        code: "RATE_LIMITED",
        error: `Terlalu banyak percobaan login. Coba lagi dalam ${accountLimit.retryAfterSeconds} detik.`,
      };
      return NextResponse.json(payload, {
        status: 429,
        headers: { "Retry-After": String(accountLimit.retryAfterSeconds) },
      });
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      const accountExists = await checkAccountExists(
        supabase,
        email,
        identifier,
        usernameCandidate
      );

      if (accountExists === false) {
        const payload: LoginApiResponse = {
          code: "EMAIL_NOT_FOUND",
          error: "Email/Username salah",
        };
        return NextResponse.json(payload, { status: 401 });
      }

      if (accountExists === true) {
        const payload: LoginApiResponse = {
          code: "WRONG_PASSWORD",
          error: "Kata Sandi salah",
        };
        return NextResponse.json(payload, { status: 401 });
      }

      const payload: LoginApiResponse = {
        code: "INVALID_CREDENTIALS",
        error: "Email/Username atau Kata Sandi salah",
      };
      return NextResponse.json(payload, { status: 401 });
    }

    const { data: profileRow, error: profileError } = await supabase
      .from("profiles")
      .select("id, name, username, role, status, last_login")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profileRow) {
      await supabase.auth.signOut();
      const payload: LoginApiResponse = {
        code: "PROFILE_NOT_FOUND",
        error: "Profil staf tidak ditemukan. Hubungi Admin/Pemilik.",
      };
      return NextResponse.json(payload, { status: 403 });
    }

    if (profileRow.status !== "Aktif") {
      await supabase.auth.signOut();
      const payload: LoginApiResponse = {
        code: "ACCOUNT_INACTIVE",
        error: "Akun Anda sedang dinonaktifkan. Hubungi Admin/Pemilik.",
      };
      return NextResponse.json(payload, { status: 403 });
    }

    const user = mapDbProfile(profileRow as DbProfileRow);
    const payload: LoginApiResponse = {
      code: "LOGIN_SUCCESS",
      message: "Login Berhasil",
      user,
    };

    return NextResponse.json(payload);
  } catch {
    const payload: LoginApiResponse = {
      code: "SERVER_ERROR",
      error: "Terjadi kesalahan pada server saat login.",
    };
    return NextResponse.json(payload, { status: 500 });
  }
}
