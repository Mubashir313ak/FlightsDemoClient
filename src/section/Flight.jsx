import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// --- Same AIRPORTS mock list for suggestions ---
const AIRPORTS = [
  "Antwerp",
  "Brussels",
  "ORD",
  "SFO",
  "LHR",
  "DXB",
  "KHI",
  "ISB",
  "LHE",
  "HND",
  "CDG",
];

export default function FlightSearchPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filterAirline, setFilterAirline] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [airports, setAirports] = useState([]);

  useEffect(() => {
    async function loadAirports() {
      const res = await fetch("/api/airports");
      const data = await res.json();
      setAirports(data);
    }
    loadAirports();
  }, []);
  const searchBarRef = useRef(null);

  // Autocomplete for "from"
  useEffect(() => {
    const q = from.trim().toLowerCase();
    if (!q) return setSuggestions([]);
    setSuggestions(
      airports.filter((a) => a.toLowerCase().includes(q)).slice(0, 6)
    );
  }, [from]);

  // 🔑 API Search
  async function onSearch(e) {
    e && e.preventDefault();
    setLoading(true);
    setResults([]);
    setTotal(0);

    const params = new URLSearchParams({
      from,
      to,
      dateFrom,
      dateTo,
      airline: filterAirline,
    });

    const res = await fetch(`/api/flights?${params.toString()}`);
    const data = await res.json();

    setResults(data.results);
    setTotal(data.total);
    setLoading(false);
    setFiltersOpen(true);
  }

  // Derived filtered results (airline already handled server-side, but keep for client)
  const displayed = results.filter((r) => {
    if (
      filterAirline &&
      !r.airline?.toLowerCase().includes(filterAirline.toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg shadow-md flex items-center justify-center text-white font-bold">
              TF
            </div>
            <div>
              <h1 className="text-xl font-semibold">
                The Task — Historical Flights
              </h1>
              <p className="text-sm text-gray-500">
                Search past flights — CSV powered
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-600">Demo • Using Kaggle CSV</div>
        </div>

        {/* Search area */}
        <motion.div
          ref={searchBarRef}
          layout
          transition={{ layout: { duration: 0.5, type: "spring" } }}
          className={`bg-white rounded-2xl shadow p-4 ${
            results.length ? "mb-6" : "mb-12"
          }`}
        >
          <motion.form
            onSubmit={onSearch}
            className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
          >
            {/* From input with suggestions */}
            <div className="col-span-2 relative">
              <label className="text-xs text-gray-500">From</label>
              <input
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                onFocus={() => setShowFromSuggestions(true)}
                onBlur={() =>
                  setTimeout(() => setShowFromSuggestions(false), 150)
                }
                placeholder="Origin airport code..."
                className="w-full mt-1 p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              <AnimatePresence>
                {showFromSuggestions && from.trim() && (
                  <motion.ul
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="absolute z-40 left-0 right-0 bg-white border border-gray-200 rounded-lg mt-2 shadow max-h-44 overflow-auto"
                  >
                    {suggestions.length ? (
                      suggestions.map((s) => (
                        <li
                          key={s}
                          onMouseDown={() => setFrom(s)}
                          className="p-2 cursor-pointer hover:bg-gray-50"
                        >
                          {s}
                        </li>
                      ))
                    ) : (
                      <li className="p-2 text-sm text-gray-400">
                        No suggestions
                      </li>
                    )}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* To input */}
            <div className="col-span-2 relative">
              <label className="text-xs text-gray-500">To</label>
              <input
                value={to}
                onChange={(e) => setTo(e.target.value)}
                onFocus={() => setShowToSuggestions(true)}
                onBlur={() =>
                  setTimeout(() => setShowToSuggestions(false), 150)
                }
                placeholder="Destination airport code..."
                className="w-full mt-1 p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <div className="md:col-span-1 flex items-center gap-2 justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium shadow hover:brightness-105 disabled:opacity-60"
              >
                Search
              </button>
            </div>
          </motion.form>
        </motion.div>

        {/* Results */}
        <div>
          {loading && (
            <div className="animate-pulse space-y-3">
              <div className="h-5 w-32 bg-gray-200 rounded"></div>
              <div className="h-5 w-48 bg-gray-200 rounded"></div>
              <div className="h-40 bg-gray-200 rounded"></div>
            </div>
          )}

          {!loading && results.length > 0 && (
            <motion.div>
              <div className="text-xl font-semibold mb-2">
                {displayed.length} flights found
              </div>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Airline</th>
                      <th className="px-4 py-3 text-left">Flight</th>
                      <th className="px-4 py-3 text-left">From</th>
                      <th className="px-4 py-3 text-left">To</th>
                      <th className="px-4 py-3 text-left">Depart</th>
                      <th className="px-4 py-3 text-left">Arrive</th>
                      <th className="px-4 py-3 text-left">Duration</th>
                      <th className="px-4 py-3 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayed.map((r) => (
                      <tr key={r.id} className="border-t">
                        <td className="px-4 py-3">{r.airline}</td>
                        <td className="px-4 py-3">{r.flightNumber}</td>
                        <td className="px-4 py-3">{r.from}</td>
                        <td className="px-4 py-3">{r.to}</td>
                        <td className="px-4 py-3">{r.depart}</td>
                        <td className="px-4 py-3">{r.arrive}</td>
                        <td className="px-4 py-3">
                          {Math.floor(r.durationMin / 60)}h {r.durationMin % 60}
                          m
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">
                          ${r.price}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
