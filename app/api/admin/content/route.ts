import { z } from "zod";
import { revalidateTag } from "next/cache";
import { getSupabase } from "@/lib/supabase";
import {
  sectionSchemas,
  editableSections,
  isEditableSection,
} from "@/lib/content-schema";
import {
  getProfileFresh,
  getOverriddenSections,
  sectionValue,
  PROFILE_TAG,
} from "@/lib/content";

export const runtime = "nodejs";

// Auth is enforced by middleware for all /api/admin/* routes.

export async function GET() {
  const [profile, overridden] = await Promise.all([
    getProfileFresh(),
    getOverriddenSections(),
  ]);
  return Response.json({
    sections: editableSections.map((section) => ({
      section,
      overridden: overridden.includes(section),
      data: sectionValue(profile, section),
    })),
  });
}

const putSchema = z.object({ section: z.string(), data: z.unknown() });

export async function PUT(req: Request) {
  const supabase = getSupabase();
  if (!supabase) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  let body: z.infer<typeof putSchema>;
  try {
    body = putSchema.parse(await req.json());
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  if (!isEditableSection(body.section)) {
    return Response.json({ error: "unknown_section" }, { status: 400 });
  }

  const parsed = sectionSchemas[body.section].safeParse(body.data);
  if (!parsed.success) {
    return Response.json(
      {
        error: "validation_failed",
        issues: parsed.error.issues.map(
          (i) => `${i.path.join(".") || "(root)"}: ${i.message}`
        ),
      },
      { status: 422 }
    );
  }

  const { error } = await supabase.from("content_overrides").upsert({
    section: body.section,
    data: parsed.data,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    console.error("override upsert failed:", error.message);
    return Response.json({ error: "storage_failed" }, { status: 500 });
  }

  revalidateTag(PROFILE_TAG, { expire: 0 });
  return Response.json({ ok: true });
}

const deleteSchema = z.object({ section: z.string() });

export async function DELETE(req: Request) {
  const supabase = getSupabase();
  if (!supabase) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  let body: z.infer<typeof deleteSchema>;
  try {
    body = deleteSchema.parse(await req.json());
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  if (!isEditableSection(body.section)) {
    return Response.json({ error: "unknown_section" }, { status: 400 });
  }

  const { error } = await supabase
    .from("content_overrides")
    .delete()
    .eq("section", body.section);
  if (error) {
    console.error("override delete failed:", error.message);
    return Response.json({ error: "storage_failed" }, { status: 500 });
  }

  revalidateTag(PROFILE_TAG, { expire: 0 });
  return Response.json({ ok: true });
}
