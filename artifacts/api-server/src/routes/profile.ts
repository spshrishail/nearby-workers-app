import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, postsTable, followsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import {
  UpdateProfileBody,
  UpdateProfileResponse,
  GetProfileStatsResponse,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/profile/stats", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;

  const [[{ value: followersCount }], [{ value: followingCount }], [{ value: postCount }]] =
    await Promise.all([
      db.select({ value: count() }).from(followsTable).where(eq(followsTable.followingId, userId)),
      db.select({ value: count() }).from(followsTable).where(eq(followsTable.followerId, userId)),
      db.select({ value: count() }).from(postsTable).where(eq(postsTable.userId, userId)),
    ]);

  res.json(
    GetProfileStatsResponse.parse({
      followersCount: Number(followersCount),
      followingCount: Number(followingCount),
      postCount: Number(postCount),
    }),
  );
});

router.patch("/profile", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, bio, category, avatarUrl, address, experienceYears, startingPrice, responseTimeMinutes } = parsed.data;

  const updates: Partial<typeof usersTable.$inferInsert> = {};
  if (name !== undefined) updates.name = name;
  if (bio !== undefined) updates.bio = bio;
  if (category !== undefined) updates.category = category;
  if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;
  if (address !== undefined) updates.address = address;
  if (experienceYears !== undefined) updates.experienceYears = experienceYears;
  if (startingPrice !== undefined) updates.startingPrice = startingPrice;
  if (responseTimeMinutes !== undefined) updates.responseTimeMinutes = responseTimeMinutes;

  const [user] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, req.userId!))
    .returning();

  res.json(
    UpdateProfileResponse.parse({
      id: user.id,
      phone: user.phone,
      name: user.name,
      type: user.type,
      category: user.category ?? null,
      bio: user.bio ?? null,
      avatarUrl: user.avatarUrl ?? null,
      latitude: user.latitude ? Number(user.latitude) : null,
      longitude: user.longitude ? Number(user.longitude) : null,
      address: user.address ?? null,
    }),
  );
});

export default router;
