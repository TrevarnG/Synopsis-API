import axios, { AxiosResponse } from "axios";
import { initDb } from "../db/db";
import { Ollama } from "ollama";
import { Movie } from "../models/movie";

export const fetchMovie = async (title: string): Promise<Movie> => {
  let movie: Movie | null = await getMovieFromDb(title);
  if (movie === null) {
    let OMDB = await getMovieFromOMDB(title);
    if (OMDB.Response === "False") {
      let [synopsis, confidence] = await generateSynopsis(title);
      movie = {
        Title: title,
        Plot: synopsis,
        Source: "LLM",
        Confidence: confidence,
      };
    } else {
      movie = {
        Title: OMDB.Title,
        Plot: OMDB.Plot,
        Source: "OMDB",
        Confidence: 100,
      };
    }
  } else {
    return movie;
  }

  await saveMovieToDb(movie);
  return movie;
};

export const generateSynopsis = async (title: string): Promise<Array<any>> => {
  const ollama = new Ollama({
    host: "http://localhost:11434",
  });
  const model = "phi3:mini";
  const prompt = `
  Generate a synopsis for a movie titled "${title}" then provide a confidence score between 0 and 100
  about how plausible you think the synopsis is.
  Respond ONLY in JSON:
  {
    "synopsis": string,
    "confidence": number
  }
  `;

  let response = await ollama.generate({
    model,
    prompt,
    format: "json", // ensures JSON output
  });

  let parsed = JSON.parse(response.response);
  let LlmGeneration: any[] = [];
  LlmGeneration.push(parsed.synopsis);
  LlmGeneration.push(parsed.confidence);
  return LlmGeneration;
};

export const getMovieFromOMDB = async (title: string): Promise<any> => {
  const OMDB_API_KEY = "4168efbb";
  const response: AxiosResponse<any> = await axios.get(
    "http://www.omdbapi.com/",
    {
      params: { apikey: OMDB_API_KEY, t: title },
    }
  );
  return response.data;
};

export const saveMovieToDb = async (movie: Movie): Promise<void> => {
  const db = await initDb();

  await db.run(
    `INSERT INTO movies (title, plot, source, confidence) VALUES (?, ?, ?, ?)`,
    movie.Title ?? "",
    movie.Plot ?? "",
    movie.Source ?? "",
    movie.Confidence ?? ""
  );

  await db.close();
};

export const getMovieFromDb = async (title: string): Promise<Movie | null> => {
  const db = await initDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      plot TEXT,
      source BOOLEAN,
      confidence INTEGER
    )
  `);

  const movie = await db.get(
    `SELECT * FROM movies WHERE LOWER(title) LIKE LOWER(?)`,
    [`%${title}%`]
  );

  await db.close();
  return movie || null;
};
