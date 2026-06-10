import { db } from "@workspace/db";
import { usersTable, postsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { logger } from "./logger";

const DEMO_WORKERS = [
  {
    phone: "+910000000001",
    name: "Rajesh Kumar",
    type: "worker",
    category: "Plumber",
    bio: "10+ years fixing pipes and plumbing systems across Mumbai. Available 24/7 for emergencies.",
    avatarUrl: "https://i.pravatar.cc/150?img=11",
    latitude: "19.0760",
    longitude: "72.8777",
    address: "Andheri West, Mumbai",
  },
  {
    phone: "+910000000002",
    name: "Sanjay Electricals",
    type: "worker",
    category: "Electrician",
    bio: "Certified electrician with expertise in residential and commercial wiring. Safety first.",
    avatarUrl: "https://i.pravatar.cc/150?img=12",
    latitude: "19.0896",
    longitude: "72.8656",
    address: "Borivali East, Mumbai",
  },
  {
    phone: "+910000000003",
    name: "Priya Painting Works",
    type: "worker",
    category: "Painter",
    bio: "Interior & exterior painting with premium quality paints. Free colour consultation included.",
    avatarUrl: "https://i.pravatar.cc/150?img=32",
    latitude: "19.1136",
    longitude: "72.8697",
    address: "Kandivali West, Mumbai",
  },
  {
    phone: "+910000000004",
    name: "Mohammed Carpenter",
    type: "worker",
    category: "Carpenter",
    bio: "Custom furniture, wardrobes, and modular kitchens. 15 years of craftsmanship.",
    avatarUrl: "https://i.pravatar.cc/150?img=13",
    latitude: "18.9220",
    longitude: "72.8347",
    address: "Colaba, Mumbai",
  },
  {
    phone: "+910000000005",
    name: "Arjun Fitness Coach",
    type: "worker",
    category: "Sports Coach",
    bio: "Personal trainer & football coach. Certified by NSCA. Home visits available.",
    avatarUrl: "https://i.pravatar.cc/150?img=14",
    latitude: "19.0330",
    longitude: "73.0297",
    address: "Navi Mumbai",
  },
  {
    phone: "+910000000006",
    name: "Deepa House Cleaner",
    type: "worker",
    category: "Cleaning",
    bio: "Deep cleaning, post-renovation cleanup, and regular maid service. Trusted & verified.",
    avatarUrl: "https://i.pravatar.cc/150?img=33",
    latitude: "19.0760",
    longitude: "72.9010",
    address: "Powai, Mumbai",
  },
  {
    phone: "+910000000007",
    name: "Vinod AC Repair",
    type: "worker",
    category: "AC Repair",
    bio: "AC installation, service, and repair for all brands. Same-day service guaranteed.",
    avatarUrl: "https://i.pravatar.cc/150?img=15",
    latitude: "19.1197",
    longitude: "72.9050",
    address: "Thane West",
  },
  {
    phone: "+910000000008",
    name: "Kavya Tutor",
    type: "worker",
    category: "Tutor",
    bio: "M.Sc Mathematics. Home tuitions for grades 8-12 and JEE/NEET preparation.",
    avatarUrl: "https://i.pravatar.cc/150?img=44",
    latitude: "18.9667",
    longitude: "72.8333",
    address: "Bandra West, Mumbai",
  },
];

const POST_IMAGES = [
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600",
  "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600",
  "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600",
  "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=600",
  "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600",
  "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600",
  "https://images.unsplash.com/photo-1527689368864-3a821dbccc34?w=600",
];

const POST_CAPTIONS = [
  "Just completed a full bathroom renovation in Andheri. New pipes, new look! 🔧",
  "Wired a 3BHK apartment in Borivali today. Proper earthing and MCB protection installed ⚡",
  "Fresh coat of Royale on a 2BHK in Kandivali. Before & after is stunning! 🎨",
  "Modular kitchen wardrobe installation completed in Colaba. Customer is very happy! 🪵",
  "Early morning football training session in Navi Mumbai. 15 kids improving every day ⚽",
  "Deep cleaned a 3BHK post renovation in Powai. Took 6 hours but spotless result! 🧹",
  "Serviced 4 ACs in one building today — summer is here! ❄️",
  "2 students cracked JEE Mains this month! So proud of them 📚",
];

export async function seedIfEmpty(): Promise<void> {
  const [{ value: workerCount }] = await db
    .select({ value: count() })
    .from(usersTable)
    .where(eq(usersTable.type, "worker"));

  if (Number(workerCount) > 0) {
    return;
  }

  logger.info("Seeding demo workers and posts...");

  const insertedWorkers = await db
    .insert(usersTable)
    .values(DEMO_WORKERS)
    .returning();

  const postValues = insertedWorkers.map((worker, i) => ({
    userId: worker.id,
    imageUrl: POST_IMAGES[i % POST_IMAGES.length],
    caption: POST_CAPTIONS[i % POST_CAPTIONS.length],
    category: worker.category ?? "General",
    location: worker.address ?? "Mumbai",
    likesCount: Math.floor(Math.random() * 80) + 10,
    commentsCount: Math.floor(Math.random() * 20) + 2,
  }));

  await db.insert(postsTable).values(postValues);

  logger.info({ count: insertedWorkers.length }, "Demo seed complete");
}
