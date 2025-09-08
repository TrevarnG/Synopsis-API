import { Router, Request, Response } from "express";
import { fetchMovie } from "../services/MovieService";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const { title } = req.query;

    if (!title || typeof title !== "string") {
      return res
        .status(400)
        .json({ error: "Title query parameter is required" });
    }

    const movie = await fetchMovie(title);
    res.json(movie);
  } catch (error: any) {
    console.error("Error fetching movie:", error.message);
    res.status(500).json({ error: "Failed to fetch movie" });
  }
});

export default router;
