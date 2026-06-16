const express = require("express");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const app = express();
app.use(express.json());


app.use("/auth", authRoutes);
app.use("/orders", orderRoutes);
module.exports = app;
