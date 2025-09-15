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
  const [fromSuggestions, setFromSuggestions] = useState([]);
  const [toSuggestions, setToSuggestions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filterAirline, setFilterAirline] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("price");
  const [airports, setAirports] = useState([]);

  const searchBarRef = useRef(null);

  useEffect(() => {
    async function loadAirports() {
      try {
        const res = await fetch("/api/airports");
        const data = await res.json();
        setAirports(data);
      } catch (error) {
        console.warn("Could not load airports from API, using fallback list");
        setAirports(AIRPORTS);
      }
    }
    loadAirports();
  }, []);

  // Autocomplete for "from"
  useEffect(() => {
    const q = from.trim().toLowerCase();
    if (!q) return setFromSuggestions([]);
    setFromSuggestions(
      airports.filter((a) => a.toLowerCase().includes(q)).slice(0, 6)
    );
  }, [from, airports]);

  // Autocomplete for "to"
  useEffect(() => {
    const q = to.trim().toLowerCase();
    if (!q) return setToSuggestions([]);
    setToSuggestions(
      airports.filter((a) => a.toLowerCase().includes(q)).slice(0, 6)
    );
  }, [to, airports]);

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

    try {
      const res = await fetch(`/api/flights?${params.toString()}`);
      const data = await res.json();

      setResults(data.results || []);
      setTotal(data.total || 0);
      setFiltersOpen(true);

      // Scroll search bar to top after results load
      setTimeout(() => {
        if (searchBarRef.current) {
          searchBarRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
            inline: "nearest",
          });
        }
      }, 100);
    } catch (error) {
      console.error("Search failed:", error);
      setResults([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }

  // Derived filtered results with sorting
  const displayed = results
    .filter((r) => {
      if (
        filterAirline &&
        !r.airline?.toLowerCase().includes(filterAirline.toLowerCase())
      )
        return false;
      if (dateFrom && r.depart < dateFrom) return false;
      if (dateTo && r.depart > dateTo) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price":
          return a.price - b.price;
        case "duration":
          return a.durationMin - b.durationMin;
        case "departure":
          return a.depart.localeCompare(b.depart);
        case "airline":
          return a.airline.localeCompare(b.airline);
        default:
          return 0;
      }
    });

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Sticky Header */}
      <motion.div
        className="bg-white/90 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-40"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl shadow-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">TF</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  The Task — Historical Flights
                </h1>
                <p className="text-sm text-gray-600">
                  Search past flights — CSV powered
                </p>
              </div>
            </div>
            <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              Demo • Using Kaggle CSV
            </div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search area */}
        <motion.div
          ref={searchBarRef}
          layout
          transition={{
            layout: { duration: 0.7, type: "spring", damping: 15 },
          }}
          className={`bg-white rounded-3xl shadow-xl border border-gray-100 p-8 ${
            results.length ? "mb-8" : "mb-16"
          }`}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Search Flights
            </h2>
            <p className="text-gray-600">Find historical flight data</p>
          </motion.div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* From input with suggestions */}
              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-indigo-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    From
                  </div>
                </label>
                <input
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  onFocus={() => setShowFromSuggestions(true)}
                  onBlur={() =>
                    setTimeout(() => setShowFromSuggestions(false), 200)
                  }
                  placeholder="Origin airport code..."
                  className="w-full px-4 py-4 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                />
                <AnimatePresence>
                  {showFromSuggestions &&
                    from.trim() &&
                    fromSuggestions.length > 0 && (
                      <motion.ul
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute z-50 left-0 right-0 bg-white border border-gray-200 rounded-xl mt-2 shadow-xl max-h-48 overflow-auto"
                      >
                        {fromSuggestions.map((s) => (
                          <li
                            key={s}
                            onMouseDown={() => {
                              setFrom(s);
                              setShowFromSuggestions(false);
                            }}
                            className="px-4 py-3 cursor-pointer hover:bg-indigo-50 transition-colors duration-150 border-b border-gray-100 last:border-b-0"
                          >
                            <span className="font-medium text-gray-900">
                              {s}
                            </span>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                </AnimatePresence>
              </div>

              {/* To input with suggestions */}
              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-indigo-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    To
                  </div>
                </label>
                <input
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  onFocus={() => setShowToSuggestions(true)}
                  onBlur={() =>
                    setTimeout(() => setShowToSuggestions(false), 200)
                  }
                  placeholder="Destination airport code..."
                  className="w-full px-4 py-4 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                />
                <AnimatePresence>
                  {showToSuggestions &&
                    to.trim() &&
                    toSuggestions.length > 0 && (
                      <motion.ul
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute z-50 left-0 right-0 bg-white border border-gray-200 rounded-xl mt-2 shadow-xl max-h-48 overflow-auto"
                      >
                        {toSuggestions.map((s) => (
                          <li
                            key={s}
                            onMouseDown={() => {
                              setTo(s);
                              setShowToSuggestions(false);
                            }}
                            className="px-4 py-3 cursor-pointer hover:bg-indigo-50 transition-colors duration-150 border-b border-gray-100 last:border-b-0"
                          >
                            <span className="font-medium text-gray-900">
                              {s}
                            </span>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex justify-center">
              <motion.button
                onClick={onSearch}
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-12 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                {loading ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Searching...
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                    Search Flights
                  </div>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl p-8"
          >
            <div className="animate-pulse space-y-6">
              <div className="flex items-center justify-between">
                <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                <div className="h-6 bg-gray-200 rounded w-32"></div>
              </div>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-16 bg-gray-200 rounded-xl"></div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Filters Section */}
        <AnimatePresence>
          {filtersOpen && !loading && results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -20, height: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">
                  Filter & Sort
                </h3>
                <button
                  onClick={() => setFiltersOpen(!filtersOpen)}
                  className="text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  {filtersOpen ? "Hide Filters" : "Show Filters"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="price">Price (Low to High)</option>
                    <option value="duration">Duration (Short to Long)</option>
                    <option value="departure">Departure Time</option>
                    <option value="airline">Airline</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Airline
                  </label>
                  <input
                    value={filterAirline}
                    onChange={(e) => setFilterAirline(e.target.value)}
                    placeholder="Filter by airline..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date From
                  </label>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date To
                  </label>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        <AnimatePresence>
          {!loading && results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {/* Results Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    {displayed.length} flights found
                  </h3>
                  <p className="text-gray-600">
                    {displayed.length !== total &&
                      `Showing ${displayed.length} of ${total} results`}
                  </p>
                </div>
                <div className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-full font-semibold">
                  {from} → {to}
                </div>
              </div>

              {/* Results Table */}
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Airline
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Flight
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Route
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Departure
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Arrival
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Duration
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Price
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {displayed.map((r, index) => (
                        <motion.tr
                          key={r.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                          className="hover:bg-gray-50 transition-colors duration-150"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="font-semibold text-gray-900">
                              {r.airline}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-indigo-600">
                              {r.flightNumber}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-gray-900">
                                {r.from}
                              </span>
                              <svg
                                className="w-4 h-4 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                                />
                              </svg>
                              <span className="font-medium text-gray-900">
                                {r.to}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {r.depart}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {r.arrive}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-600">
                              {formatDuration(r.durationMin)}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="text-lg font-bold text-green-600">
                              ${r.price}
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {displayed.length === 0 && (
                <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No flights match your filters
                  </h3>
                  <p className="text-gray-500">
                    Try adjusting your search criteria or filters
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
