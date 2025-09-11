import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { userModel } from "./Schema/user.schema.js";
import { postModel } from "./Schema/post.schema.js";
import { hash } from "bcrypt";
const app = express();
app.use(express.json());
app.use(cors());

const Port = 5000;

const connectToDb = async () => {
  await mongoose.connect(
    "mongodb+srv://Saraa:pass123@cluster0.iaixoxn.mongodb.net/"
  );
};
connectToDb();

app.post("/user", async (req, res) => {
  const body = req.body;

  const username = body.username;

  const password = body.password;
  const email = body.email;
  const saltRound = 10;
  const hashedPassword = await hash(password, saltRound);
  const isExisting = await userModel.findOne({ email });

  if (isExisting) {
    res.status(400).json({ message: "user already exist!" });
  } else {
    const createdUser = await userModel.create({
      username: username,
      password: hashedPassword,
      email: email,
    });
    res.json(createdUser);
  }
});

app.post("/post", async (req, res) => {
  const body = req.body;
  const { caption, images, userId } = body;
  const createdUser = await postModel.create({
    caption,
    images,
    user: userId,
  });
  res.status(200).json(createdUser);
});
// app.get ("", async (req, res) => {})
app.listen(Port, () => {
  console.log("server is running on http://localhost/" + Port);
});
