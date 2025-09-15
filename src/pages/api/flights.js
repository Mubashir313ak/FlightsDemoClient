// Enhanced airport data with proper normalization
const AIRPORT_DATA = [
  {
    name: "John F. Kennedy International Airport",
    code: "JFK",
    city: "New York",
  },
  {
    name: "Los Angeles International Airport",
    code: "LAX",
    city: "Los Angeles",
  },
  { name: "Heathrow Airport", code: "LHR", city: "London" },
  { name: "Dubai International Airport", code: "DXB", city: "Dubai" },
  { name: "Karachi Jinnah International", code: "KHI", city: "Karachi" },
  { name: "Islamabad International", code: "ISB", city: "Islamabad" },
  { name: "Lahore Allama Iqbal", code: "LHE", city: "Lahore" },
  { name: "Tokyo Haneda", code: "HND", city: "Tokyo" },
  { name: "Charles de Gaulle", code: "CDG", city: "Paris" },
  { name: "Frankfurt am Main", code: "FRA", city: "Frankfurt" },
  { name: "Amsterdam Schiphol", code: "AMS", city: "Amsterdam" },
  { name: "Singapore Changi", code: "SIN", city: "Singapore" },
  { name: "Hong Kong International", code: "HKG", city: "Hong Kong" },
  { name: "Beijing Capital International", code: "PEK", city: "Beijing" },
  { name: "Sydney Kingsford Smith", code: "SYD", city: "Sydney" },
  { name: "Brussels Airport", code: "BRU", city: "Brussels" },
  { name: "Antwerp International", code: "ANR", city: "Antwerp" },
  { name: "Chicago O'Hare", code: "ORD", city: "Chicago" },
  { name: "San Francisco International", code: "SFO", city: "San Francisco" },
];

// Normalize airport identifier (extract code or use name)
function normalizeAirportId(input) {
  if (!input) return "";

  // Check if it's already a code (3-4 uppercase letters)
  if (/^[A-Z]{3,4}$/.test(input.trim())) {
    return input.trim();
  }

  // Try to extract code from parentheses
  const codeMatch = input.match(/$$([^)]+)$$/);
  if (codeMatch) {
    return codeMatch[1];
  }

  // Try to find matching airport by name
  const inputLower = input.toLowerCase().trim();
  const matchedAirport = AIRPORT_DATA.find(
    (airport) =>
      airport.name.toLowerCase().includes(inputLower) ||
      airport.city.toLowerCase().includes(inputLower) ||
      inputLower.includes(airport.city.toLowerCase())
  );

  if (matchedAirport) {
    return matchedAirport.code;
  }

  // Return first word as fallback
  return input.split(" ")[0].trim();
}

function generateFlightData(fromCode, toCode) {
  const airlines = [
    "Emirates",
    "Qatar Airways",
    "Lufthansa",
    "British Airways",
    "Air France",
    "KLM",
    "Turkish Airlines",
    "Singapore Airlines",
    "Cathay Pacific",
    "United Airlines",
    "Delta Airlines",
    "American Airlines",
    "Etihad Airways",
    "Swiss International",
    "Austrian Airlines",
    "Alitalia",
  ];

  const getFlightCount = (from, to) => {
    const majorAirports = [
      "JFK",
      "LAX",
      "LHR",
      "DXB",
      "CDG",
      "FRA",
      "AMS",
      "SIN",
      "HKG",
      "ORD",
      "SFO",
    ];
    const fromMajor = majorAirports.includes(from);
    const toMajor = majorAirports.includes(to);

    if (fromMajor && toMajor) {
      // Major to major routes: 15-25 flights
      return Math.floor(Math.random() * 11) + 15;
    } else if (fromMajor || toMajor) {
      // One major airport: 8-18 flights
      return Math.floor(Math.random() * 11) + 8;
    } else {
      // Regional routes: 3-12 flights
      return Math.floor(Math.random() * 10) + 3;
    }
  };

  const count = getFlightCount(fromCode, toCode);
  const flights = [];

  for (let i = 0; i < count; i++) {
    const airline = airlines[Math.floor(Math.random() * airlines.length)];
    const flightNum =
      airline.substring(0, 2).toUpperCase() +
      (1000 + Math.floor(Math.random() * 9000));
    const departHour = Math.floor(Math.random() * 24);
    const departMin = Math.floor(Math.random() * 60);
    const duration = Math.floor(Math.random() * 480) + 60; // 1-8 hours

    // Calculate arrival time
    const totalMins = departHour * 60 + departMin + duration;
    const arriveHour = Math.floor(totalMins / 60) % 24;
    const arriveMin = totalMins % 60;

    flights.push({
      id: i + 1,
      airline: airline,
      flightNumber: flightNum,
      from: fromCode,
      to: toCode,
      depart: `${departHour.toString().padStart(2, "0")}:${departMin
        .toString()
        .padStart(2, "0")}`,
      arrive: `${arriveHour.toString().padStart(2, "0")}:${arriveMin
        .toString()
        .padStart(2, "0")}`,
      durationMin: duration,
      price: Math.floor(Math.random() * 1200) + 200,
      stops: Math.random() > 0.6 ? Math.floor(Math.random() * 2) + 1 : 0,
      date: "2024-12-01", // Default date
    });
  }
  return flights;
}

export default function handler(req, res) {
  try {
    const {
      from = "",
      to = "",
      dateFrom = "",
      dateTo = "",
      airline = "",
    } = req.query;

    // Normalize airport identifiers
    const fromCode = normalizeAirportId(from);
    const toCode = normalizeAirportId(to);

    // Validate that we have both airports
    if (!fromCode || !toCode) {
      return res.status(400).json({
        error: "Both departure and destination airports are required",
        total: 0,
        results: [],
      });
    }

    // Check if trying to search same airport
    if (fromCode === toCode) {
      return res.status(400).json({
        error: "Departure and destination cannot be the same",
        total: 0,
        results: [],
      });
    }

    let results = generateFlightData(fromCode, toCode);

    // Apply filters
    if (airline) {
      results = results.filter((flight) =>
        flight.airline.toLowerCase().includes(airline.toLowerCase())
      );
    }

    if (dateFrom) {
      const fromDate = new Date(dateFrom);
      results = results.filter((flight) => new Date(flight.date) >= fromDate);
    }

    if (dateTo) {
      const toDate = new Date(dateTo);
      results = results.filter((flight) => new Date(flight.date) <= toDate);
    }

    // Sort by price by default
    results.sort((a, b) => a.price - b.price);

    // Limit results for performance
    results = results.slice(0, 100);

    res.status(200).json({
      total: results.length,
      results,
      from: fromCode,
      to: toCode,
    });
  } catch (error) {
    console.error("Flight API Error:", error);
    res.status(500).json({
      error: "Internal server error",
      total: 0,
      results: [],
    });
  }
}
