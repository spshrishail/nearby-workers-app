import { db } from "@workspace/db";
import { usersTable, postsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { logger } from "./logger";

const DEMO_WORKERS = [
  {
    phone: "+910000000001",
    name: "Rajesh Kumar",
    type: "worker" as const,
    category: "Plumber",
    bio: "10+ years fixing pipes and plumbing systems across Mumbai. Available 24/7 for emergencies. Specialised in bathroom renovation, concealed piping and water heater installation.",
    avatarUrl: "https://i.pravatar.cc/150?img=11",
    latitude: "19.0760",
    longitude: "72.8777",
    address: "Andheri West, Mumbai",
    isVerified: true,
    rating: "4.8",
    ratingCount: 143,
    experienceYears: 12,
    startingPrice: 299,
    responseTimeMinutes: 20,
  },
  {
    phone: "+910000000002",
    name: "Sanjay Electricals",
    type: "worker" as const,
    category: "Electrician",
    bio: "Certified electrician with expertise in residential and commercial wiring. Safety-first approach. MCB replacement, inverter setup, CCTV wiring and load balancing.",
    avatarUrl: "https://i.pravatar.cc/150?img=12",
    latitude: "19.0896",
    longitude: "72.8656",
    address: "Borivali East, Mumbai",
    isVerified: true,
    rating: "4.9",
    ratingCount: 89,
    experienceYears: 8,
    startingPrice: 349,
    responseTimeMinutes: 30,
  },
  {
    phone: "+910000000003",
    name: "Priya Painting Works",
    type: "worker" as const,
    category: "Painter",
    bio: "Interior & exterior painting with premium quality Asian Paints and Berger. Free colour consultation. Texture painting, waterproofing, and wall putty specialisation.",
    avatarUrl: "https://i.pravatar.cc/150?img=32",
    latitude: "19.1136",
    longitude: "72.8697",
    address: "Kandivali West, Mumbai",
    isVerified: true,
    rating: "4.7",
    ratingCount: 201,
    experienceYears: 9,
    startingPrice: 250,
    responseTimeMinutes: 45,
  },
  {
    phone: "+910000000004",
    name: "Mohammed Carpenter",
    type: "worker" as const,
    category: "Carpenter",
    bio: "Custom furniture, wardrobes, and modular kitchens. 15 years of craftsmanship. Specialised in teak and engineered wood work. Guaranteed quality and on-time delivery.",
    avatarUrl: "https://i.pravatar.cc/150?img=13",
    latitude: "18.9220",
    longitude: "72.8347",
    address: "Colaba, Mumbai",
    isVerified: false,
    rating: "4.6",
    ratingCount: 67,
    experienceYears: 15,
    startingPrice: 500,
    responseTimeMinutes: 60,
  },
  {
    phone: "+910000000005",
    name: "Arjun Fitness Coach",
    type: "worker" as const,
    category: "Sports Coach",
    bio: "Personal trainer & football coach. Certified by NSCA. Home visits available. Specialised in weight loss, muscle building, and youth sports coaching.",
    avatarUrl: "https://i.pravatar.cc/150?img=14",
    latitude: "19.0330",
    longitude: "73.0297",
    address: "Navi Mumbai",
    isVerified: true,
    rating: "4.9",
    ratingCount: 54,
    experienceYears: 6,
    startingPrice: 400,
    responseTimeMinutes: 15,
  },
  {
    phone: "+910000000006",
    name: "Deepa House Cleaner",
    type: "worker" as const,
    category: "Cleaning",
    bio: "Deep cleaning, post-renovation cleanup, and regular maid service. Trusted & background-verified. Eco-friendly products. Sofa, carpet and upholstery cleaning available.",
    avatarUrl: "https://i.pravatar.cc/150?img=33",
    latitude: "19.0760",
    longitude: "72.9010",
    address: "Powai, Mumbai",
    isVerified: true,
    rating: "4.7",
    ratingCount: 176,
    experienceYears: 5,
    startingPrice: 199,
    responseTimeMinutes: 30,
  },
  {
    phone: "+910000000007",
    name: "Vinod AC Repair",
    type: "worker" as const,
    category: "AC Repair",
    bio: "AC installation, service, and repair for all brands — LG, Daikin, Voltas, Blue Star. Same-day service guaranteed. Genuine spare parts only.",
    avatarUrl: "https://i.pravatar.cc/150?img=15",
    latitude: "19.1197",
    longitude: "72.9050",
    address: "Thane West",
    isVerified: true,
    rating: "4.8",
    ratingCount: 112,
    experienceYears: 10,
    startingPrice: 399,
    responseTimeMinutes: 25,
  },
  {
    phone: "+910000000008",
    name: "Kavya Tutor",
    type: "worker" as const,
    category: "Tutor",
    bio: "M.Sc Mathematics, B.Ed. Home tuitions for grades 8-12, JEE/NEET preparation. 95% success rate. Also available online. Weekend batches available.",
    avatarUrl: "https://i.pravatar.cc/150?img=44",
    latitude: "18.9667",
    longitude: "72.8333",
    address: "Bandra West, Mumbai",
    isVerified: true,
    rating: "4.9",
    ratingCount: 78,
    experienceYears: 7,
    startingPrice: 350,
    responseTimeMinutes: 10,
  },
];

const POST_DATA = [
  {
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600",
    caption: "Just completed a full bathroom renovation in Andheri. New concealed pipes, shower cubicle, and anti-leak joints. Client is super happy! 🔧",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600",
    caption: "Wired a 3BHK apartment in Borivali today. Proper earthing, MCB protection and modular switches installed. Safety guaranteed ⚡",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600",
    caption: "Fresh coat of Royale Lustre on a 2BHK in Kandivali. The before & after is stunning! Free colour consultation with every project 🎨",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=600",
    caption: "Modular wardrobe installation completed in Colaba. Full teak wood with soft-close hinges. 15 years of craftsmanship in every joint 🪵",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600",
    caption: "Early morning football training session in Navi Mumbai. 15 kids improving every week. Book your personal training slot today ⚽",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600",
    caption: "Deep cleaned a 3BHK post renovation in Powai. 6 hours, eco-friendly products, spotless result! Sofa deep clean included for free 🧹",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600",
    caption: "Serviced 4 Daikin ACs in one building today — summer is here! Gas charging + coil cleaning done. Same-day service guaranteed ❄️",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1527689368864-3a821dbccc34?w=600",
    caption: "2 of my students cracked JEE Mains this month with 98+ percentile! So proud. Enrol now for the next batch 📚",
  },
];

export async function backfillDemoWorkerFields(): Promise<void> {
  for (const w of DEMO_WORKERS) {
    await db
      .update(usersTable)
      .set({
        name: w.name,
        bio: w.bio,
        avatarUrl: w.avatarUrl,
        category: w.category,
        address: w.address,
        latitude: w.latitude,
        longitude: w.longitude,
        isVerified: w.isVerified,
        rating: w.rating,
        ratingCount: w.ratingCount,
        experienceYears: w.experienceYears,
        startingPrice: w.startingPrice,
        responseTimeMinutes: w.responseTimeMinutes,
      })
      .where(eq(usersTable.phone, w.phone));
  }
  logger.info("Demo worker fields backfilled");
}

export async function seedIfEmpty(): Promise<void> {
  const [{ value: workerCount }] = await db
    .select({ value: count() })
    .from(usersTable)
    .where(eq(usersTable.type, "worker"));

  if (Number(workerCount) > 0) {
    await backfillDemoWorkerFields();
    return;
  }

  logger.info("Seeding demo workers and posts...");

  const insertedWorkers = await db
    .insert(usersTable)
    .values(DEMO_WORKERS)
    .returning();

  const postValues = insertedWorkers.map((worker, i) => ({
    userId: worker.id,
    imageUrl: POST_DATA[i % POST_DATA.length].imageUrl,
    caption: POST_DATA[i % POST_DATA.length].caption,
    category: worker.category ?? "General",
    location: worker.address ?? "Mumbai",
    likesCount: [87, 134, 219, 167, 73, 256, 98, 342][i % 8],
    commentsCount: [12, 23, 41, 18, 9, 34, 15, 67][i % 8],
  }));

  await db.insert(postsTable).values(postValues);

  logger.info({ count: insertedWorkers.length }, "Demo seed complete");
}
