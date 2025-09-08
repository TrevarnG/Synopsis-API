import express from "express";
import cors from "cors";
import movieRoutes from "./controllers/MovieController";

const app = express();
const port = 3000;

app.use(
  cors({
    credentials: true,
    origin: ["http://localhost:4200"],
  }),
  express.json()
);
app.use("/movie", movieRoutes);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
