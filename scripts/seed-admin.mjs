import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !secretKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ACCOUNTS = [
  {
    email: process.env.SEED_ADMIN_EMAIL || "admin@segaria.com",
    password: process.env.SEED_ADMIN_PASSWORD || "admin123",
    username: process.env.SEED_ADMIN_USERNAME || "admin",
    name: process.env.SEED_ADMIN_NAME || "Administrator",
    role: "Admin",
  },
  {
    email: process.env.SEED_KASIR_EMAIL || "kasir@segaria.com",
    password: process.env.SEED_KASIR_PASSWORD || "kasir123",
    username: process.env.SEED_KASIR_USERNAME || "kasir",
    name: process.env.SEED_KASIR_NAME || "Kasir Utama",
    role: "Kasir",
  },
];

async function seedAccounts() {
  const { data: listData, error: listError } =
    await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });

  if (listError) throw listError;

  for (const acc of ACCOUNTS) {
    let user = listData.users.find(
      (u) => u.email?.toLowerCase() === acc.email.toLowerCase()
    );

    if (!user) {
      const { data: created, error: createError } =
        await supabase.auth.admin.createUser({
          email: acc.email,
          password: acc.password,
          email_confirm: true,
          app_metadata: { role: acc.role },
          user_metadata: { name: acc.name, username: acc.username },
        });

      if (createError) throw createError;
      user = created.user;
      console.log(`Created auth user: ${acc.email} (${user.id})`);
    } else {
      await supabase.auth.admin.updateUserById(user.id, {
        app_metadata: { role: acc.role },
      });
      console.log(`Auth user exists: ${acc.email} (${user.id})`);
    }

    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        name: acc.name,
        username: acc.username,
        role: acc.role,
        status: "Aktif",
      },
      { onConflict: "id" }
    );

    if (profileError) throw profileError;
  }

  console.log("Seed completed for Admin/Pemilik and Kasir accounts.");
}

seedAccounts().catch((err) => {
  console.error("Failed to seed accounts:", err);
  process.exit(1);
});
