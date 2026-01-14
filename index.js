import express from "express";
import cors from "cors";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import "dotenv/config";
import cookieParser from "cookie-parser";

const app = express();

app.use(cors());
app.use(helmet());
app.use(cookieParser());
app.use(express.json());

const PORT = process.env.PORT || 5001;

app.post("/api/login", (req, res) => {
  const { id, pass } = req.body;

  if (typeof id !== "string" && typeof pass !== "string") {
    return res.status(501);
  }

  if (!id || !pass) {
    return res.status(500).json({ message: "All fields required!" });
  }

  const response = process.env.ID === id && process.env.PASS === pass;
  const token = jwt.sign({ id, pass }, process.env.JWT_SECRET, {
    expiresIn: "10d",
  });

  res.cookie("CYBER", token);

  if (response) {
    return res.status(200).json({ message: "loged in", token });
  } else {
    return res.status(503).json({ message: "Invalid cradentials!" });
  }
});

app.listen(PORT, () => {
  console.log("Server running!");
});
