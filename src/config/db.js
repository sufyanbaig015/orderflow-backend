const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const connectDB = async () => {
  try {
    await pool.query("SELECT NOW()");
    console.log("PostgreSQL connected");
  } catch (error) {
    console.log("PostgreSQL connection error:", error.message);
    process.exit(1);
  }
};

module.exports = {
  pool,
  connectDB,
};