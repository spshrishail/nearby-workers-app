import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { followsTable, notificationsTable, usersTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import {
  ToggleFollowParams,
  ToggleFollowResponse,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.post("/follow/:userId", requireAuth, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.userId)
    ? req.params.userId[0]
    : req.params.userId;

  const params = ToggleFollowParams.safeParse({ userId: Number(rawId) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const followingId = params.data.userId;
  const followerId = req.userId!;

  if (followerId === followingId) {
    res.status(400).json({ error: "Cannot follow yourself" });
    return;
  }

  const [existing] = await db
    .select()
    .from(followsTable)
    .where(
      and(
        eq(followsTable.followerId, followerId),
        eq(followsTable.followingId, followingId),
      ),
    );

  let following: boolean;

  if (existing) {
    await db
      .delete(followsTable)
      .where(
        and(
          eq(followsTable.followerId, followerId),
          eq(followsTable.followingId, followingId),
        ),
      );
    following = false;
  } else {
    await db.insert(followsTable).values({ followerId, followingId });
    following = true;

    const [followerUser] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, followerId));

    await db.insert(notificationsTable).values({
      userId: followingId,
      type: "follow",
      fromUserId: followerId,
      message: `${followerUser?.name ?? "Someone"} started following you`,
    });
  }

  const [{ value: followers }] = await db
    .select({ value: count() })
    .from(followsTable)
    .where(eq(followsTable.followingId, followingId));

  res.json(ToggleFollowResponse.parse({ following, followers: Number(followers) }));
});

export default router;
