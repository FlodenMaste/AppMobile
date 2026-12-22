const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/services", require("./routes/service.routes"));
app.use("/api/appointments", require("./routes/appointment.routes"));

app.use((req, res) => res.status(404).json({ message: "Route introuvable" }));
app.use(require("./middlewares/error"));

module.exports = app;
