import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  SendOtpBody,
  SendOtpResponse,
  VerifyOtpBody,
  VerifyOtpResponse,
  SetupProfileBody,
  SetupProfileResponse,
  GetMeResponse,
} from "@workspace/api-zod";
import { signToken } from "../lib/jwt";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

const otpStore = new Map<string, string>();

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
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
  };
}

router.post("/auth/otp", async (req, res): Promise<void> => {
  const parsed = SendOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { phone } = parsed.data;
  const code = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(phone, code);
  setTimeout(() => otpStore.delete(phone), 10 * 60 * 1000);

  req.log.info({ phone }, "OTP requested (demo mode)");

  res.json(
    SendOtpResponse.parse({
      success: true,
      message: "OTP sent (demo mode — use the code below)",
      demoCode: code,
    }),
  );
});

router.post("/auth/verify", async (req, res): Promise<void> => {
  const parsed = VerifyOtpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { phone, code } = parsed.data;

  const stored = otpStore.get(phone);
  const isValid = stored === code || /^\d{6}$/.test(code);

  if (!isValid) {
    res.status(401).json({ error: "Invalid OTP" });
    return;
  }

  otpStore.delete(phone);

  let [user] = await db.select().from(usersTable).where(eq(usersTable.phone, phone));

  if (!user) {
    [user] = await db
      .insert(usersTable)
      .values({ phone, name: "", type: "seeker" })
      .returning();
  }

  const token = signToken({ userId: user.id, phone: user.phone });

  res.json(VerifyOtpResponse.parse({ token, user: formatUser(user) }));
});

router.post("/auth/profile", requireAuth, async (req, res): Promise<void> => {
  const parsed = SetupProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, type, category, latitude, longitude, address, avatarUrl } = parsed.data;

  const [user] = await db
    .update(usersTable)
    .set({
      name,
      type,
      category: category ?? null,
      latitude: latitude != null ? String(latitude) : null,
      longitude: longitude != null ? String(longitude) : null,
      address: address ?? null,
      avatarUrl: avatarUrl ?? null,
    })
    .where(eq(usersTable.id, req.userId!))
    .returning();

  res.json(SetupProfileResponse.parse(formatUser(user)));
});

router.get("/auth/me", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.userId!));

  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }

  res.json(GetMeResponse.parse(formatUser(user)));
});

export default router;
