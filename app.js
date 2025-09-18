const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const bodyParser = require("body-parser");
const authRoutes = require("./routes/auth");

const app = express();

// ------------------------
// Kết nối MongoDB
// ------------------------
mongoose
  .connect("mongodb://127.0.0.1:27017/auth", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

// ------------------------
// Middleware
// ------------------------
app.use(bodyParser.json());

// Sử dụng cookie cho session
app.use(
  session({
    name: "sid", // Tên cookie
    secret: "mySecretKey",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: "mongodb://127.0.0.1:27017/auth",
      collectionName: "sessions",
    }),
    cookie: {
      maxAge: 1000 * 60 * 60, // 1 giờ
      sameSite: true,
      httpOnly: true, // cookie không truy cập bằng JS frontend
    },
  })
);

// ------------------------
// Routes
// ------------------------
app.use("/auth", authRoutes);

// Trang chủ test
app.get("/", (req, res) => {
  if (req.session.userId) {
    res.send(`<h2>Welcome user ${req.session.userId}</h2>`);
  } else {
    res.send("<h2>Hello Guest</h2>");
  }
});

// ------------------------
// Start server
// ------------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
