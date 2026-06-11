import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, postsTable, followsTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import {
  ListWorkersResponse,
  GetWorkerResponse,
  GetWorkerParams,
} from "@workspace/api-zod";
import { requireAuth, optionalAuth } from "../middlewares/requireAuth";
import { haversineKm } from "../lib/time";

const router: IRouter = Router();

async function buildWorkerProfiles(
  workers: (typeof usersTable.$inferSelect)[],
  callerUserId?: number,
  userLat?: number,
  userLng?: number,
) {
  return Promise.all(
    workers.map(async (w) => {
      const [{ value: followers }] = await db
        .select({ value: count() })
        .from(followsTable)
        .where(eq(followsTable.followingId, w.id));

      const [{ value: postCount }] = await db
        .select({ value: count() })
        .from(postsTable)
        .where(eq(postsTable.userId, w.id));

      let isFollowing = false;
      if (callerUserId) {
        const [follow] = await db
          .select()
          .from(followsTable)
          .where(
            and(
              eq(followsTable.followerId, callerUserId),
              eq(followsTable.followingId, w.id),
            ),
          );
        isFollowing = !!follow;
      }

      let distance = "Nearby";
      if (userLat != null && userLng != null && w.latitude && w.longitude) {
        const km = haversineKm(
          userLat,
          userLng,
          Number(w.latitude),
          Number(w.longitude),
        );
        distance = km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)} km`;
      }

      const rating = w.rating ? Number(w.rating) : 4.5;
      const reviewCount = w.ratingCount ?? 0;

      return {
        id: w.id,
        name: w.name || "Worker",
        category: w.category ?? "General",
        rating,
        reviewCount,
        distance,
        location: w.address ?? "Mumbai",
        avatarUrl: w.avatarUrl ?? `https://i.pravatar.cc/150?img=${(w.id % 70) + 1}`,
        bio: w.bio ?? "Professional service provider. Available for bookings.",
        isVerified: w.isVerified ?? false,
        phone: w.phone,
        followers: Number(followers),
        postCount: Number(postCount),
        isFollowing,
        experienceYears: w.experienceYears ?? null,
        startingPrice: w.startingPrice ?? null,
        responseTimeMinutes: w.responseTimeMinutes ?? null,
      };
    }),
  );
}

router.get("/workers", optionalAuth, async (req, res): Promise<void> => {
  const { category, q, lat, lng } = req.query as Record<string, string | undefined>;

  let workers = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.type, "worker"));

  if (category && category !== "All" && category !== "all") {
    workers = workers.filter(
      (w) => w.category?.toLowerCase() === category.toLowerCase(),
    );
  }

  if (q && q.trim()) {
    const qLower = q.toLowerCase();
    workers = workers.filter(
      (w) =>
        w.name.toLowerCase().includes(qLower) ||
        w.category?.toLowerCase().includes(qLower) ||
        w.bio?.toLowerCase().includes(qLower) ||
        w.address?.toLowerCase().includes(qLower),
    );
  }

  const userLat = lat ? Number(lat) : undefined;
  const userLng = lng ? Number(lng) : undefined;

  const profiles = await buildWorkerProfiles(workers, req.userId, userLat, userLng);
  res.json(ListWorkersResponse.parse(profiles));
});

router.get("/workers/:id", optionalAuth, async (req, res): Promise<void> => {
  const paramRaw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetWorkerParams.safeParse({ id: Number(paramRaw) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [worker] = await db
    .select()
    .from(usersTable)
    .where(and(eq(usersTable.id, params.data.id), eq(usersTable.type, "worker")));

  if (!worker) {
    res.status(404).json({ error: "Worker not found" });
    return;
  }

  const [profile] = await buildWorkerProfiles([worker], req.userId);
  res.json(GetWorkerResponse.parse(profile));
});

export default router;
