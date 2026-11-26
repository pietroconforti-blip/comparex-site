import { createServerFn } from "@tanstack/react-start";
import { getOffer, isCityId, type CityId } from "@/data/catalog";
import { mobileProvider, providerIdFor } from "@/data/providers";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

export type Profile = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  university: string;
  addressLine: string;
  postalCode: string;
  city: CityId;
};

export type DraftStatus = "draft" | "cancelled";

export type MobileDraft = {
  id: string;
  offerId: string;
  providerId: string;
  offerName: string;
  providerName: string;
  monthlyLabel: string;
  officialUrl: string;
  status: DraftStatus;
  referralRef: string;
  commissionStatus: "not_agreed";
  createdAt: string;
  updatedAt: string;
  handoffAt: string | null;
};

export type SavedPackage = {
  id: string;
  name: string;
  city: CityId;
  offerIds: string[];
  createdAt: string;
};

export type DashboardData = {
  profile: Profile | null;
  drafts: MobileDraft[];
  packages: SavedPackage[];
};

const COMMISSION_NOTE =
  "No commission is recognised. CompareX has no signed commission agreement with this provider, and an internal draft is not an approved or activated contract.";

function stamp(value: unknown) {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return value == null ? "" : String(value);
}

function text(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function parseProfile(input: unknown): Profile {
  const row = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const cityRaw = text(row.city, 20);
  const profile: Profile = {
    firstName: text(row.firstName, 80),
    lastName: text(row.lastName, 80),
    email: text(row.email, 160).toLowerCase(),
    phone: text(row.phone, 40),
    dateOfBirth: text(row.dateOfBirth, 10),
    university: text(row.university, 120),
    addressLine: text(row.addressLine, 160),
    postalCode: text(row.postalCode, 16),
    city: isCityId(cityRaw) ? cityRaw : "vienna",
  };
  if (!profile.firstName || !profile.lastName) throw new Error("Enter your first and last name.");
  if (!isEmail(profile.email)) throw new Error("Enter a valid email address.");
  if (profile.phone.length < 6) throw new Error("Enter a phone number.");
  if (!isDate(profile.dateOfBirth)) throw new Error("Enter a date of birth.");
  if (!profile.addressLine || !profile.postalCode) throw new Error("Enter your address and postal code.");
  return profile;
}

type ProfileRow = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  university: string;
  address_line: string;
  postal_code: string;
  city: string;
};

function mapProfile(row: ProfileRow): Profile {
  return {
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    dateOfBirth: row.date_of_birth,
    university: row.university,
    addressLine: row.address_line,
    postalCode: row.postal_code,
    city: isCityId(row.city) ? row.city : "vienna",
  };
}

async function writeProfile(userId: string, profile: Profile) {
  const sql = await getSql();
  await sql`
    insert into profiles (
      user_id, first_name, last_name, email, phone, date_of_birth,
      university, address_line, postal_code, city, updated_at
    ) values (
      ${userId}, ${profile.firstName}, ${profile.lastName}, ${profile.email},
      ${profile.phone}, ${profile.dateOfBirth}, ${profile.university},
      ${profile.addressLine}, ${profile.postalCode}, ${profile.city}, now()
    )
    on conflict (user_id) do update set
      first_name = excluded.first_name,
      last_name = excluded.last_name,
      email = excluded.email,
      phone = excluded.phone,
      date_of_birth = excluded.date_of_birth,
      university = excluded.university,
      address_line = excluded.address_line,
      postal_code = excluded.postal_code,
      city = excluded.city,
      updated_at = now()
  `;
}

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<DashboardData> => {
    const sql = await getSql();
    const userId = context.userId;
    const profiles = await sql<ProfileRow>`
      select first_name, last_name, email, phone, date_of_birth, university,
             address_line, postal_code, city
      from profiles where user_id = ${userId}
    `;
    const drafts = await sql<{
      id: string;
      offer_id: string;
      provider_id: string;
      offer_name: string;
      provider_name: string;
      monthly_label: string;
      official_url: string;
      status: string;
      created_at: unknown;
      updated_at: unknown;
      referral_ref: string | null;
      handoff_at: unknown;
    }>`
      select d.id, d.offer_id, d.provider_id, d.offer_name, d.provider_name,
             d.monthly_label, d.official_url, d.status, d.created_at, d.updated_at,
             c.referral_ref,
             (
               select max(created_at) from referral_events e
               where e.draft_id = d.id and e.user_id = d.user_id and e.event_type = 'external_handoff'
             ) as handoff_at
      from mobile_drafts d
      left join commission_records c on c.draft_id = d.id and c.user_id = d.user_id
      where d.user_id = ${userId}
      order by d.updated_at desc
    `;
    const packages = await sql<{
      id: string;
      name: string;
      city: string;
      offer_ids: string;
      created_at: unknown;
    }>`
      select id, name, city, offer_ids, created_at
      from packages where user_id = ${userId}
      order by created_at desc
      limit 12
    `;

    return {
      profile: profiles[0] ? mapProfile(profiles[0]) : null,
      drafts: drafts.map((row) => ({
        id: row.id,
        offerId: row.offer_id,
        providerId: row.provider_id,
        offerName: row.offer_name,
        providerName: row.provider_name,
        monthlyLabel: row.monthly_label,
        officialUrl: row.official_url,
        status: row.status === "cancelled" ? "cancelled" : "draft",
        referralRef: row.referral_ref ?? "Pending",
        commissionStatus: "not_agreed",
        createdAt: stamp(row.created_at),
        updatedAt: stamp(row.updated_at),
        handoffAt: row.handoff_at ? stamp(row.handoff_at) : null,
      })),
      packages: packages.flatMap((row) => {
        let offerIds: string[] = [];
        try {
          const parsed = JSON.parse(row.offer_ids) as unknown;
          if (Array.isArray(parsed)) {
            offerIds = parsed.filter((item): item is string => typeof item === "string");
          }
        } catch {
          offerIds = [];
        }
        if (!isCityId(row.city)) return [];
        return [
          {
            id: row.id,
            name: row.name,
            city: row.city,
            offerIds,
            createdAt: stamp(row.created_at),
          },
        ];
      }),
    };
  });

export const saveMobileDraft = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    return {
      profile: parseProfile(row.profile),
      offerId: text(row.offerId, 80),
      intermediaryConsent: row.intermediaryConsent === true,
      dataConsent: row.dataConsent === true,
    };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    if (!data.intermediaryConsent || !data.dataConsent) {
      throw new Error("Both consents are required before a draft can be saved.");
    }
    const offer = getOffer(data.offerId);
    const providerId = offer ? providerIdFor(offer.provider) : null;
    if (!offer || offer.category !== "mobile" || !providerId || !mobileProvider(offer.provider)) {
      throw new Error("CompareX One drafts are only available for listed spusu and yesss! tariffs.");
    }
    const sql = await getSql();
    const userId = context.userId;
    await writeProfile(userId, data.profile);
    const monthlyLabel =
      offer.monthlyEur == null ? "Price on the provider site" : `€${offer.monthlyEur.toFixed(2)} / month, cited`;
    const existing = await sql<{ id: string }>`
      select id from mobile_drafts
      where user_id = ${userId} and offer_id = ${offer.id} and status = 'draft'
      limit 1
    `;
    const draftId = existing[0]?.id ?? crypto.randomUUID();
    if (existing[0]) {
      await sql`
        update mobile_drafts set
          offer_name = ${offer.name},
          provider_name = ${offer.provider},
          monthly_label = ${monthlyLabel},
          official_url = ${offer.officialUrl},
          updated_at = now()
        where id = ${draftId} and user_id = ${userId}
      `;
    } else {
      await sql`
        insert into mobile_drafts (
          id, user_id, offer_id, provider_id, offer_name, provider_name,
          monthly_label, official_url, status
        ) values (
          ${draftId}, ${userId}, ${offer.id}, ${providerId}, ${offer.name}, ${offer.provider},
          ${monthlyLabel}, ${offer.officialUrl}, 'draft'
        )
      `;
      const referralRef = `CX-${draftId.slice(0, 8).toUpperCase()}`;
      await sql`
        insert into commission_records (
          id, user_id, draft_id, provider_id, offer_id, referral_ref,
          application_status, commission_status, note
        ) values (
          ${crypto.randomUUID()}, ${userId}, ${draftId}, ${providerId}, ${offer.id},
          ${referralRef}, 'draft', 'not_agreed', ${COMMISSION_NOTE}
        )
      `;
    }
    await sql`
      insert into consent_records (id, user_id, draft_id, purpose, granted)
      values
        (${crypto.randomUUID()}, ${userId}, ${draftId}, 'intermediary_disclosure', true),
        (${crypto.randomUUID()}, ${userId}, ${draftId}, 'draft_personal_data', true)
    `;
    await sql`
      insert into referral_events (id, user_id, draft_id, offer_id, provider_id, event_type)
      values (${crypto.randomUUID()}, ${userId}, ${draftId}, ${offer.id}, ${providerId}, 'draft_saved')
    `;
    return { draftId };
  });

export const cancelMobileDraft = createServerFn({ method: "POST" })
  .validator((draftId: unknown) => text(draftId, 80))
  .middleware([authMiddleware])
  .handler(async ({ context, data: draftId }) => {
    if (!draftId) throw new Error("Missing draft.");
    const sql = await getSql();
    const userId = context.userId;
    const rows = await sql<{ offer_id: string; provider_id: string }>`
      update mobile_drafts
      set status = 'cancelled', updated_at = now()
      where id = ${draftId} and user_id = ${userId} and status = 'draft'
      returning offer_id, provider_id
    `;
    const row = rows[0];
    if (!row) return { ok: false };
    await sql`
      update commission_records
      set application_status = 'cancelled', updated_at = now()
      where draft_id = ${draftId} and user_id = ${userId}
    `;
    await sql`
      insert into referral_events (id, user_id, draft_id, offer_id, provider_id, event_type)
      values (${crypto.randomUUID()}, ${userId}, ${draftId}, ${row.offer_id}, ${row.provider_id}, 'draft_cancelled')
    `;
    return { ok: true };
  });

export const recordHandoff = createServerFn({ method: "POST" })
  .validator((draftId: unknown) => text(draftId, 80))
  .middleware([authMiddleware])
  .handler(async ({ context, data: draftId }) => {
    if (!draftId) throw new Error("Save a draft before opening the provider site.");
    const sql = await getSql();
    const userId = context.userId;
    const rows = await sql<{ offer_id: string; provider_id: string; official_url: string; status: string }>`
      select offer_id, provider_id, official_url, status
      from mobile_drafts
      where id = ${draftId} and user_id = ${userId}
      limit 1
    `;
    const row = rows[0];
    if (!row || row.status !== "draft") {
      throw new Error("Only an open CompareX draft can record a handoff. This does not submit an application.");
    }
    await sql`
      insert into referral_events (id, user_id, draft_id, offer_id, provider_id, event_type)
      values (${crypto.randomUUID()}, ${userId}, ${draftId}, ${row.offer_id}, ${row.provider_id}, 'external_handoff')
    `;
    return { url: row.official_url };
  });

export const savePackage = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    const cityRaw = text(row.city, 20);
    const ids = Array.isArray(row.offerIds)
      ? row.offerIds.filter((item): item is string => typeof item === "string").slice(0, 8)
      : [];
    return {
      city: isCityId(cityRaw) ? cityRaw : "vienna",
      offerIds: [...new Set(ids)],
      name: text(row.name, 80) || "Student shortlist",
    };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const known = data.offerIds.filter((id) => getOffer(id));
    if (known.length === 0) throw new Error("Add at least one offer.");
    const sql = await getSql();
    const id = crypto.randomUUID();
    await sql`
      insert into packages (id, user_id, name, city, offer_ids)
      values (${id}, ${context.userId}, ${data.name}, ${data.city}, ${JSON.stringify(known)})
    `;
    await sql`
      insert into referral_events (id, user_id, draft_id, offer_id, provider_id, event_type)
      values (${crypto.randomUUID()}, ${context.userId}, null, ${known[0]}, 'shortlist', 'package_saved')
    `;
    return { id };
  });
