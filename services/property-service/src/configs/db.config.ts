import mongoose from "mongoose";
import config from "./config";
import successMessage from "../lang/success.message";

const connection = async () => {
  const connect = await mongoose.connect(config.MONGO_URI ?? "");
  if (connect) {
    console.log(successMessage.DATABASE_CONNECTED);
  }
};
export default connection;
