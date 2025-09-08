import sqlite3 from "sqlite3";
import { open } from "sqlite";

// Open the database (creates file if it doesn’t exist)
export const initDb = async () => {
  return open({
    filename: "./movies.db",
    driver: sqlite3.Database,
  });
};
