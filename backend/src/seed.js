import dns from "node:dns/promises";
dns.setServers(["8.8.8.8", "1.1.1.1"]); // Forces Node to use public DNS resolvers

import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDb } from "./db.js";
import { User } from "./models/User.js";
import { Product } from "./models/Product.js";
import { rupeesToPaise } from "./utils/money.js";

async function run() {
  await connectDb();

  const adminEmail = "admin@awesomepetshop.in";
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const passwordHash = await bcrypt.hash("admin123", 10);
    admin = await User.create({
      name: "Store Admin",
      email: adminEmail,
      passwordHash,
      role: "admin",
    });
    console.log("Created admin:", adminEmail, "/ admin123");
  }

  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      {
        name: "Royal Canin Puppy Food",
        description: "Complete nutrition for puppies",
        image:
          "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400",
        priceInPaise: rupeesToPaise(1299),
        discountPercent: 10,
        stock: 40,
        inStock: true,
        soldCount: 120,
        category: "Food",
      },
      {
        name: "Cat Scratching Post",
        description: "Tall sisal post for indoor cats",
        image:
          "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=400",
        priceInPaise: rupeesToPaise(2499),
        discountPercent: 0,
        stock: 3,
        inStock: true,
        soldCount: 45,
        category: "Accessories",
      },
      {
        name: "Aquarium Starter Kit",
        description: "10L tank with filter",
        image:
          "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=400",
        priceInPaise: rupeesToPaise(3499),
        discountPercent: 15,
        stock: 0,
        inStock: false,
        soldCount: 12,
        category: "Aquatics",
      },
    ]);
    console.log("Seeded sample products");
  }

  await mongoose.disconnect();
  console.log("Seed done");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
