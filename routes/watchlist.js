import express from "express";
import { getWatchlist, readWatchlists, findById, addMovie, updateMovie, deleteMovie } from "../utils/db.js";
import { verifyToken } from "../utils/jwt.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeModification } from "../middleware/authorize.js";

const router = express.Router();

function requireWatchlistAuth(req, res, next) {
  const authHeader = req.headers.authorization || req.headers.Authorization;

  if (!authHeader || typeof authHeader !== "string") {
    return res.status(401).json({ error: "Authorization header is required" });
  }

  const [scheme, token] = authHeader.trim().split(/\s+/);

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Malformed Authorization header" });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

router.use(requireWatchlistAuth);

router.get("/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const watchList = await getWatchlist(userId);
    return res.status(200).json(watchList);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch watchlist" });
  }
});

router.post(
  "/:userId/movies",
  authenticate,
  authorizeModification, (req, res) => {
    const userId = Number(req.params.userId);
    const { title, genre, watched = false } = req.body || {};

    if (!title || !genre) {
      return res
        .status(400)
        .json({ error: "title and genre are required" });
    }

    const movieData = { title, genre };

    const targetUser = findById(userId);
    if (!targetUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const newMovie = addMovie(userId, movieData)
    
    return res.status(201).json(newMovie);
  },
);

router.put(
  "/:userId/movies/:movieId",
  authenticate,
  authorizeModification,
  (req, res) => {
    const userId = Number(req.params.userId);
    const movieId = Number(req.params.movieId);
    const targetUser = findById(userId);

    if (!targetUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const watchlists = readWatchlists();
    const key = String(userId);
    const userWatchlist = Array.isArray(watchlists[key]) ? watchlists[key] : [];

    const movieIndex = userWatchlist.findIndex(
      (movie) => String(movie.id) === String(movieId),
    );

    if (movieIndex === -1) {
      return res.status(404).json({ error: "Movie not found" });
    }

    const existingMovie = userWatchlist[movieIndex];
    const { title, genre, watched } = req.body || {};

    const updates = {
      title: title? title : existingMovie[title],
      genre: genre ? genre : existingMovie[genre],
      watched: watched ? watched : existingMovie[watched]
    }

    const updatedMovie = updateMovie(userId, movieId, updates)

    return res.status(200).json(updatedMovie);
  },
);

router.delete(
  "/:userId/movies/:movieId",
  authenticate,
  authorizeModification,
  (req, res) => {
    const userId = Number(req.params.userId);
    const movieId = Number(req.params.movieId);
    const targetUser = findById(userId);

    if (!targetUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const watchlists = readWatchlists();
    const key = String(userId);    
    const userWatchlist = Array.isArray(watchlists[key]) ? watchlists[key] : [];

    const movieIndex = userWatchlist.findIndex(
      (movie) => String(movie.id) === String(movieId),
    );

    if (movieIndex === -1) {
      return res.status(404).json({ error: "Movie not found" });
    }

    if (deleteMovie(userId, movieId)) {
      return res.status(200).json({ message: "Movie removed!"})
    }
  }
)

export default router;