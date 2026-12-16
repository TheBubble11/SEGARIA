import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("store_settings")
      .select("id")
      .limit(1);

    if (error) {
      return NextResponse.json(
        { connected: false, error: "Database unavailable." },
        { status: 500 }
      );
    }

    return NextResponse.json({ connected: true });
  } catch {
    return NextResponse.json(
      { connected: false, error: "Service unavailable." },
      { status: 500 }
    );
  }
}
