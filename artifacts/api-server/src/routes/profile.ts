import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  UpdateProfileBody,
  UpdateProfileResponse,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.patch("/profile", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, bio, category, avatarUrl, address } = parsed.data;

  const updates: Partial<typeof usersTable.$inferInsert> = {};
  if (name !== undefined) updates.name = name;
  if (bio !== undefined) updates.bio = bio;
  if (category !== undefined) updates.category = category;
  if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;
  if (address !== undefined) updates.address = address;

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
