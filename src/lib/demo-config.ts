export type DemoRole = "admin" | "artist" | "buyer";

export interface DemoAccountDef {
  role: DemoRole;
  email: string;
  name: string;
  dashboardPath: string;
  specialty?: string;
}

export const DEMO_ACCOUNTS: Record<DemoRole, DemoAccountDef> = {
  admin: {
    role: "admin",
    email: "demo-admin@arthub.demo",
    name: "Demo Admin",
    dashboardPath: "/dashboard/admin",
  },
  artist: {
    role: "artist",
    email: "demo-artist@arthub.demo",
    name: "Demo Artist",
    dashboardPath: "/dashboard/artist",
    specialty: "Digital & Modern Art",
  },
  buyer: {
    role: "buyer",
    email: "demo-buyer@arthub.demo",
    name: "Demo Buyer",
    dashboardPath: "/dashboard/user",
  },
};

export const DEMO_EMAILS = Object.values(DEMO_ACCOUNTS).map((a) =>
  a.email.toLowerCase()
);

export function isDemoEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return DEMO_EMAILS.includes(normalized) || normalized.endsWith("@arthub.demo");
}

export function isDemoUser(user?: { email?: string | null; isDemo?: boolean } | null): boolean {
  if (!user) return false;
  return Boolean(user.isDemo || isDemoEmail(user.email));
}

/**
 * Returns the MongoDB filter enforcing strict separation between
 * the demo sandbox and real production records.
 */
export function getScopeFilter(
  user?: { email?: string | null; isDemo?: boolean } | null
): Record<string, any> {
  return isDemoUser(user) ? { isDemo: true } : { isDemo: { $ne: true } };
}
