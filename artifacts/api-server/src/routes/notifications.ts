import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { notificationsTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListNotificationsResponse,
  MarkNotificationsReadResponse,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { timeAgo } from "../lib/time";

const router: IRouter = Router();

router.get("/notifications", requireAuth, async (req, res): Promise<void> => {
  const notifs = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.userId, req.userId!))
    .orderBy(desc(notificationsTable.createdAt))
    .limit(50);

  const items = await Promise.all(
    notifs.map(async (n) => {
      let fromUserName = "Index";
      let fromUserAvatarUrl = "https://i.pravatar.cc/150?img=1";

      if (n.fromUserId) {
        const [from] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, n.fromUserId));
        if (from) {
          fromUserName = from.name || "User";
          fromUserAvatarUrl =
            from.avatarUrl ?? `https://i.pravatar.cc/150?img=${from.id}`;
        }
      }

      return {
        id: n.id,
        type: n.type,
        fromUserName,
        fromUserAvatarUrl,
        message: n.message,
        timeAgo: timeAgo(new Date(n.createdAt)),
        isRead: n.isRead,
      };
    }),
  );

  res.json(ListNotificationsResponse.parse(items));
});

router.patch("/notifications/read", requireAuth, async (req, res): Promise<void> => {
  const result = await db
    .update(notificationsTable)
    .set({ isRead: true })
    .where(eq(notificationsTable.userId, req.userId!))
    .returning();

  res.json(MarkNotificationsReadResponse.parse({ updated: result.length }));
});

export default router;
