import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { Cart } from "../models/cart.model.js";

async function repairCartIndexes() {
  await connectDatabase();

  const indexes = await Cart.collection.indexes();
  const staleUserIndex = indexes.find((index) => index.name === "user_1");

  if (staleUserIndex) {
    await Cart.collection.dropIndex(staleUserIndex.name);
    console.log("Dropped obsolete carts.user_1 index.");
  } else {
    console.log("No obsolete carts.user_1 index found.");
  }

  const studentIndex = indexes.find((index) => index.name === "student_1");

  if (!studentIndex) {
    await Cart.collection.createIndex({ student: 1 }, { unique: true, name: "student_1" });
    console.log("Created unique carts.student_1 index.");
  } else {
    console.log("The carts.student_1 index already exists.");
  }
}

repairCartIndexes()
  .catch((error) => {
    console.error("Cart index repair failed:", error.message);
    process.exitCode = 1;
  })
  .finally(disconnectDatabase);
