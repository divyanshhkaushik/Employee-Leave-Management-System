require("dotenv").config();
const errorHandler = require("./middleware/errorHandler");
const cors = require("cors");
const express = require("express");
const routes = require("./routes/routes");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

app.use(routes);
app.use(errorHandler);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

const port = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

module.exports = app;