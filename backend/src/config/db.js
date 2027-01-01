import mongoose from "mongoose";

export const connectDB = async () => {
  const local = "mongodb://127.0.0.1:27017/thinkboard";
  const uri = process.env.MONGO_URI || (process.env.NODE_ENV !== "production" && local);
  if (!uri) {
    console.error("Set MONGO_URI before starting the production server.");
    process.exit(1);
  }
  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected");
  } catch {
    console.error("Could not connect to MongoDB. Check the database service and MONGO_URI.");
    process.exit(1);
  }
};
