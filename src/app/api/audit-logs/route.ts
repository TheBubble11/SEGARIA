import { NextResponse, type NextRequest } from "next/server";
import { formatIsoTimestamp, requireAdmin } from "@/lib/server/mappers";
import type { AuditAction, AuditEntityType, AuditLog } from "@/types";

interface DbAuditLogRow {
  id: string;
  actor_id: string | null;
  actor_name: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  created_at: string;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const entity = request.nextUrl.searchParams.get("entity");
  const limitParam = Number(request.nextUrl.searchParams.get("limit") ?? "100");
  const limit = Number.isNaN(limitParam)
    ? 100
    : Math.min(200, Math.max(1, limitParam));

  let query = auth.supabase
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (
    entity &&
    ["fruits", "transactions", "profiles", "store_settings"].includes(entity)
  ) {
    query = query.eq("entity_type", entity);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { error: "Gagal memuat log aktivitas." },
      { status: 500 }
    );
  }

  const logs: AuditLog[] = ((data ?? []) as DbAuditLogRow[]).map((row) => ({
    id: row.id,
    actorId: row.actor_id,
    actorName: row.actor_name,
    actorRole: row.actor_role,
    action: row.action as AuditAction,
    entityType: row.entity_type as AuditEntityType,
    entityId: row.entity_id,
    summary: row.summary,
    oldData: row.old_data,
    newData: row.new_data,
    createdAt: row.created_at,
    formattedTime: formatIsoTimestamp(row.created_at).updatedLabel,
  }));

  return NextResponse.json({ logs });
}
