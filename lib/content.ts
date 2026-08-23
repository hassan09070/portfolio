import { unstable_cache } from "next/cache";
import { profile as staticProfile } from "@/content/profile";
import { getSupabase } from "@/lib/supabase";
import {
  type AppProfile,
  type EditableSection,
  isEditableSection,
} from "@/lib/content-schema";

// Server-side profile reads: code defaults with section-level replacement from
// the content_overrides table. Cached under the "profile" tag; admin saves
// call revalidateTag("profile"). Without a DB this returns the static profile.

export const PROFILE_TAG = "profile";

function baseProfile(): AppProfile {
  // the static profile is `as const` (deep-readonly literals); widen it once
  return JSON.parse(JSON.stringify(staticProfile)) as AppProfile;
}

function applyOverride(
  target: AppProfile,
  section: EditableSection,
  data: unknown
): void {
  if (section === "top") {
    Object.assign(target, data as Partial<AppProfile>);
  } else if (section === "faq") {
    target.faq = data as AppProfile["faq"];
  } else {
    target.sections[section] = data as never;
  }
}

async function loadProfile(): Promise<AppProfile> {
  const merged = baseProfile();
  const supabase = getSupabase();
  if (!supabase) return merged;

  const { data, error } = await supabase
    .from("content_overrides")
    .select("section, data");
  if (error || !data) {
    if (error) console.error("content_overrides read failed:", error.message);
    return merged;
  }
  for (const row of data) {
    if (isEditableSection(row.section)) {
      applyOverride(merged, row.section, row.data);
    }
  }
  return merged;
}

export const getProfile = unstable_cache(loadProfile, ["profile"], {
  tags: [PROFILE_TAG],
  revalidate: 300,
});

/** Uncached read for the admin editor (always fresh). */
export async function getProfileFresh(): Promise<AppProfile> {
  return loadProfile();
}

/** Which sections currently have DB overrides (admin UI indicator). */
export async function getOverriddenSections(): Promise<EditableSection[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data } = await supabase.from("content_overrides").select("section");
  return (data ?? [])
    .map((r) => r.section as string)
    .filter(isEditableSection);
}

/** Extract one editable section's current (merged) value. */
export function sectionValue(
  profile: AppProfile,
  section: EditableSection
): unknown {
  if (section === "top") {
    const { name, firstName, title, location, email, phone, links, summary, lookingFor, personality } = profile;
    return { name, firstName, title, location, email, phone, links, summary, lookingFor, personality };
  }
  if (section === "faq") return profile.faq;
  return profile.sections[section];
}
