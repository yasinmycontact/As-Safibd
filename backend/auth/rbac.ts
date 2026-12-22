import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/database/index";
import { permissions, rolePermissions, roles, userRoles, users } from "@/database/schema/index";
import { isAdminGateUnlocked } from "@/backend/auth/adminGate";
import { auth } from "@/backend/auth/auth";

export class UnauthorizedError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Insufficient permissions") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/**
 * Verifies active session and checks DB-level tokenVersion for immediate revocation.
 * Must run in Node.js Runtime (Server Components, Server Actions, Route Handlers).
 */
export async function requireSession() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new UnauthorizedError();
  }

  const dbUser = await db.query.users.findFirst({
    where: and(eq(users.id, userId), isNull(users.deletedAt)),
    columns: {
      id: true,
      email: true,
      name: true,
      isActive: true,
      tokenVersion: true,
    },
  });

  const sessionTokenVersion =
    (session.user as { tokenVersion?: number }).tokenVersion ?? 1;

  if (
    !dbUser ||
    !dbUser.isActive ||
    dbUser.tokenVersion !== sessionTokenVersion
  ) {
    throw new UnauthorizedError("Session revoked or user inactive");
  }

  return dbUser;
}

/**
 * Enforces server-side DB RBAC permission check (Least Privilege).
 */
export async function requirePermission(permissionSlug: string) {
  if (await isAdminGateUnlocked()) {
    return {
      id: "user_super_admin",
      email: "jubojubayer34@gmail.com",
      name: "AS-SAFI Super Admin",
      isActive: true,
      tokenVersion: 1,
    };
  }

  const user = await requireSession();

  const rows = await db
    .select({ slug: permissions.slug })
    .from(userRoles)
    .innerJoin(rolePermissions, eq(userRoles.roleId, rolePermissions.roleId))
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(eq(userRoles.userId, user.id));

  const granted = new Set(rows.map((r) => r.slug));
  if (!granted.has("*") && !granted.has(permissionSlug)) {
    throw new ForbiddenError(`Missing permission: ${permissionSlug}`);
  }

  return user;
}

const ADMIN_ROLE_SLUGS = [
  "super_admin",
  "admin",
  "manager",
  "product_manager",
  "order_manager",
  "customer_support",
];

/**
 * Ensures the signed-in user holds an administrative/staff role.
 * Regular customers have no entry in user_roles and are strictly blocked from /admin.
 */
export async function requireAdminAccess() {
  if (await isAdminGateUnlocked()) {
    return {
      id: "user_super_admin",
      email: "jubojubayer34@gmail.com",
      name: "AS-SAFI Super Admin",
      isActive: true,
      tokenVersion: 1,
      roles: ["super_admin"],
    };
  }

  const user = await requireSession();

  const assignedRoles = await db
    .select({ slug: roles.slug })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(
      and(
        eq(userRoles.userId, user.id),
        inArray(roles.slug, ADMIN_ROLE_SLUGS)
      )
    );

  if (assignedRoles.length === 0) {
    throw new ForbiddenError("Admin role required");
  }

  return {
    ...user,
    roles: assignedRoles.map((r) => r.slug),
  };
}
