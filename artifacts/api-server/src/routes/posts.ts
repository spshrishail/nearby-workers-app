import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { postsTable, likesTable, usersTable, notificationsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import {
  ListPostsQueryParams,
  ListPostsResponse,
  CreatePostBody,
  ToggleLikeParams,
  ToggleLikeResponse,
} from "@workspace/api-zod";
import { requireAuth, optionalAuth } from "../middlewares/requireAuth";
import { timeAgo } from "../lib/time";

const router: IRouter = Router();

async function buildFeedPost(
  post: typeof postsTable.$inferSelect,
  worker: typeof usersTable.$inferSelect,
  callerId?: number,
) {
  let isLiked = false;
  if (callerId) {
    const [like] = await db
      .select()
      .from(likesTable)
      .where(and(eq(likesTable.userId, callerId), eq(likesTable.postId, post.id)));
    isLiked = !!like;
  }

  return {
    id: post.id,
    workerId: worker.id,
    workerName: worker.name || "Worker",
    workerAvatarUrl: worker.avatarUrl ?? `https://i.pravatar.cc/150?img=${(worker.id % 70) + 1}`,
    workerCategory: worker.category ?? "General",
    imageUrl: post.imageUrl,
    caption: post.caption,
    likes: post.likesCount,
    commentCount: post.commentsCount,
    timeAgo: timeAgo(new Date(post.createdAt)),
    location: post.location,
    isLiked,
  };
}

router.get("/posts", optionalAuth, async (req, res): Promise<void> => {
  const query = ListPostsQueryParams.safeParse(req.query);
  const category = query.success ? query.data.category : undefined;
  const workerId = query.success ? query.data.workerId : undefined;
  const offset = query.success ? (query.data.offset ?? 0) : 0;
  const limit = query.success ? (query.data.limit ?? 30) : 30;

  const posts = await db
    .select()
    .from(postsTable)
    .orderBy(desc(postsTable.createdAt))
    .limit(limit)
    .offset(offset);

  let filtered = category
    ? posts.filter((p) => p.category.toLowerCase() === category.toLowerCase())
    : posts;

  if (workerId) {
    filtered = filtered.filter((p) => p.userId === workerId);
  }

  const feedPosts = await Promise.all(
    filtered.map(async (post) => {
      const [worker] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, post.userId));
      if (!worker) return null;
      return buildFeedPost(post, worker, req.userId);
    }),
  );

  res.json(ListPostsResponse.parse(feedPosts.filter(Boolean)));
});

router.post("/posts", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!));

  if (!user || user.type !== "worker") {
    res.status(403).json({ error: "Only workers can create posts" });
    return;
  }

  const parsed = CreatePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { imageUrl, caption, category, location } = parsed.data;

  const [post] = await db
    .insert(postsTable)
    .values({
      userId: req.userId!,
      imageUrl,
      caption,
      category: category || user.category || "General",
      location: location || user.address || "Mumbai",
    })
    .returning();

  const feedPost = await buildFeedPost(post, user, req.userId);
  res.status(201).json(feedPost);
});

router.post("/posts/:id/like", requireAuth, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ToggleLikeParams.safeParse({ id: Number(rawId) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const postId = params.data.id;
  const userId = req.userId!;

  const [post] = await db
    .select()
    .from(postsTable)
    .where(eq(postsTable.id, postId));

  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  const [existing] = await db
    .select()
    .from(likesTable)
    .where(and(eq(likesTable.userId, userId), eq(likesTable.postId, postId)));

  let liked: boolean;
  let newCount: number;

  if (existing) {
    await db
      .delete(likesTable)
      .where(and(eq(likesTable.userId, userId), eq(likesTable.postId, postId)));
    const [updated] = await db
      .update(postsTable)
      .set({ likesCount: Math.max(0, post.likesCount - 1) })
      .where(eq(postsTable.id, postId))
      .returning();
    liked = false;
    newCount = updated.likesCount;
  } else {
    await db.insert(likesTable).values({ userId, postId });
    const [updated] = await db
      .update(postsTable)
      .set({ likesCount: post.likesCount + 1 })
      .where(eq(postsTable.id, postId))
      .returning();
    liked = true;
    newCount = updated.likesCount;

    if (post.userId !== userId) {
      const [liker] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.id, userId));
      await db.insert(notificationsTable).values({
        userId: post.userId,
        type: "like",
        fromUserId: userId,
        message: `${liker?.name ?? "Someone"} liked your post`,
      });
    }
  }

  res.json(ToggleLikeResponse.parse({ liked, likes: newCount }));
});

export default router;
