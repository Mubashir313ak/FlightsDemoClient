// pages/api/airports.js
import fs from "fs";
import path from "path";
import Papa from "papaparse";

let cachedAirports = null;

export default function handler(req, res) {
  if (cachedAirports) {
    return res.status(200).json(cachedAirports);
  }

  const filePath = path.join(process.cwd(), "public", "data", "flights.csv");
  const file = fs.readFileSync(filePath, "utf8");

  const { data } = Papa.parse(file, { header: true, skipEmptyLines: true });

  // Collect only unique APT_NAME
  const airports = new Set();
  data.forEach((row) => {
    if (row.APT_NAME) {
      airports.add(row.APT_NAME.trim());
    }
  });

  cachedAirports = Array.from(airports).sort();

  res.status(200).json(cachedAirports);
}
