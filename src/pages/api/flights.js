// pages/api/flights.js
import fs from "fs";
import path from "path";
import Papa from "papaparse";

export default function handler(req, res) {
  const {
    from = "",
    to = "",
    dateFrom = "",
    dateTo = "",
    airline = "",
  } = req.query;

  const filePath = path.join(process.cwd(), "public", "data", "flights.csv");
  const file = fs.readFileSync(filePath, "utf8");

  // Parse CSV
  const { data } = Papa.parse(file, { header: true, skipEmptyLines: true });

  // --- transform data: each row is a flight from one airport to another ---
  // If your CSV has columns for both origin and destination, use them. Otherwise, create dummy routes for demo.
  const mapped = data.map((r, idx) => {
    // If you have DEST_AIRPORT or similar, use it. Otherwise, skip rows without both.
    // --- generate dummy routes for every airport pair (excluding self) ---
    const airports = Array.from(
      new Set(data.map((r) => r.APT_NAME?.trim()).filter(Boolean))
    );
    let mapped = [];
    let id = 0;
    for (let i = 0; i < airports.length; i++) {
      for (let j = 0; j < airports.length; j++) {
        if (i === j) continue; // skip same airport
        // Use a random row for airline, date, etc.
        const r = data[Math.floor(Math.random() * data.length)];
        mapped.push({
          id: id++,
          airline:
            r.Airline ||
            ["Lufthansa", "Air France", "KLM", "Ryanair", "EasyJet"][
              Math.floor(Math.random() * 5)
            ],
          flightNumber: r.FlightNumber || `FL${1000 + id}`,
          from: airports[i],
          to: airports[j],
          depart: r.FLT_DATE || "2016-01-01T00:00:00Z",
          arrive: r.FLT_DATE || "2016-01-01T03:00:00Z",
          durationMin: r.FLT_TOT_1 || Math.floor(Math.random() * 180 + 60),
          price: Math.floor(Math.random() * 500) + 50,
        });
      }
    }
    let results = mapped;

    // --- filters ---
    if (from) {
      results = results.filter(
        (r) => r.from?.toLowerCase() === from.toLowerCase()
      );
    }
    if (to) {
      results = results.filter((r) => r.to?.toLowerCase() === to.toLowerCase());
    }
    if (airline) {
      results = results.filter((r) =>
        r.airline?.toLowerCase().includes(airline.toLowerCase())
      );
    }

    if (dateFrom) {
      const fromDate = new Date(dateFrom);
      results = results.filter((r) => new Date(r.depart) >= fromDate);
    }
    if (dateTo) {
      const toDate = new Date(dateTo);
      results = results.filter((r) => new Date(r.depart) <= toDate);
    }

    // Limit results for performance
    results = results.slice(0, 200);

    res.status(200).json({
      total: results.length,
      results,
    });
  });
}
