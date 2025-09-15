// pages/api/airports.js
import fs from "fs";
import path from "path";
import Papa from "papaparse";

// Enhanced airport list
const AIRPORTS_LIST = [
  "John F. Kennedy International Airport (JFK)",
  "Los Angeles International Airport (LAX)",
  "Heathrow Airport (LHR)",
  "Dubai International Airport (DXB)",
  "Karachi Jinnah International (KHI)",
  "Islamabad International (ISB)",
  "Lahore Allama Iqbal (LHE)",
  "Tokyo Haneda (HND)",
  "Charles de Gaulle (CDG)",
  "Frankfurt am Main (FRA)",
  "Amsterdam Schiphol (AMS)",
  "Singapore Changi (SIN)",
  "Hong Kong International (HKG)",
  "Beijing Capital International (PEK)",
  "Sydney Kingsford Smith (SYD)",
  "London Gatwick (LGW)",
  "Paris Orly (ORY)",
  "Brussels Airport (BRU)",
  "Antwerp International",
  "Chicago O'Hare (ORD)",
  "San Francisco International (SFO)",
  "New York La Guardia (LGA)",
  "Miami International (MIA)",
  "Toronto Pearson (YYZ)",
  "Vancouver International (YVR)",
  "Delhi Indira Gandhi (DEL)",
  "Mumbai Chhatrapati Shivaji (BOM)",
  "Bangkok Suvarnabhumi (BKK)",
  "Seoul Incheon (ICN)",
  "Tokyo Narita (NRT)",
  "Kuala Lumpur International (KUL)",
  "Jakarta Soekarno-Hatta (CGK)",
  "Manila Ninoy Aquino (MNL)",
  "Ho Chi Minh City Tan Son Nhat (SGN)",
  "Cairo International (CAI)",
  "Johannesburg OR Tambo (JNB)",
  "Cape Town International (CPT)",
  "Casablanca Mohammed V (CMN)",
  "Istanbul Airport (IST)",
  "Moscow Sheremetyevo (SVO)",
  "St. Petersburg Pulkovo (LED)",
  "Rome Fiumicino (FCO)",
  "Milan Malpensa (MXP)",
  "Barcelona El Prat (BCN)",
  "Madrid Barajas (MAD)",
  "Lisbon Portela (LIS)",
  "Oslo Gardermoen (OSL)",
  "Stockholm Arlanda (ARN)",
  "Copenhagen Kastrup (CPH)",
  "Helsinki Vantaa (HEL)",
  "Zurich Airport (ZUR)",
  "Geneva Airport (GVA)",
  "Vienna International (VIE)",
  "Prague Vaclav Havel (PRG)",
  "Warsaw Chopin (WAW)",
  "Budapest Ferenc Liszt (BUD)",
  "Bucharest Henri Coanda (OTP)",
  "Sofia Airport (SOF)",
  "Athens International (ATH)",
  "Tel Aviv Ben Gurion (TLV)",
  "Doha Hamad International (DOH)",
  "Kuwait International (KWI)",
  "Riyadh King Khalid (RUH)",
  "Jeddah King Abdulaziz (JED)",
  "Abu Dhabi International (AUH)",
  "Muscat International (MCT)",
  "Tehran Imam Khomeini (IKA)",
  "Kabul Hamid Karzai (KBL)",
  "Tashkent Islam Karimov (TAS)",
  "Almaty International (ALA)",
  "Baku Heydar Aliyev (GYD)",
];

let cachedAirports = null;

export default function handler(req, res) {
  try {
    // Use enhanced static list instead of CSV parsing
    if (cachedAirports) {
      return res.status(200).json(cachedAirports);
    }

    // Try to read from CSV if it exists, otherwise use static list
    try {
      const filePath = path.join(
        process.cwd(),
        "public",
        "data",
        "flights.csv"
      );
      const file = fs.readFileSync(filePath, "utf8");
      const { data } = Papa.parse(file, { header: true, skipEmptyLines: true });

      // Extract unique airport names from CSV
      const csvAirports = new Set();
      data.forEach((row) => {
        if (row.APT_NAME) {
          csvAirports.add(row.APT_NAME.trim());
        }
        // Also check for other possible airport columns
        if (row.AIRPORT) {
          csvAirports.add(row.AIRPORT.trim());
        }
        if (row.ORIGIN) {
          csvAirports.add(row.ORIGIN.trim());
        }
        if (row.DESTINATION) {
          csvAirports.add(row.DESTINATION.trim());
        }
      });

      // Combine CSV airports with static list
      const combinedAirports = [
        ...new Set([...Array.from(csvAirports), ...AIRPORTS_LIST]),
      ];
      cachedAirports = combinedAirports.sort();
    } catch (csvError) {
      console.warn(
        "Could not read CSV file, using static airport list:",
        csvError.message
      );
      // Use static list as fallback
      cachedAirports = AIRPORTS_LIST.sort();
    }

    res.status(200).json(cachedAirports);
  } catch (error) {
    console.error("Airports API Error:", error);
    // Return static list as ultimate fallback
    res.status(200).json(AIRPORTS_LIST.sort());
  }
}
