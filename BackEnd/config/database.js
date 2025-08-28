import moongose from "mongoose";
const connectDB = () =>
  moongose
    .connect(process.env.DB_URL)
    .then(() => console.log("Database connected successfully"))
    .catch((err) => console.log(err));

export default connectDB;
