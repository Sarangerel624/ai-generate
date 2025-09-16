import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { userModel } from "./Schema/user.schema.js";
import { postModel } from "./Schema/post.schema.js";
import { hash, compare } from "bcrypt";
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
app.get("/posts/:userId", async (req, res) => {
  const params = req.params;
  const { userId } = params;

  const posts = await postModel
    .find({
      user: userId,
    })
    .populate("user");

  res.status(200).json(posts);
});

app.post("/login", async (req, res) => {
  const body = req.body;
  const { email, password } = body;
  const user = await userModel.findOne({ email });

  if (user) {
    const hashedPassword = user.password;
    const isValid = await compare(password, hashedPassword);
    if (isValid) {
      res.json(user);
    } else {
      res.status(404).json({ message: "you're password wrong" });
    }
  } else {
    res.status(404).json({ message: "you should register" });
  }
});
app.listen(Port, () => {
  console.log("server is running on http://localhost/" + Port);
});
