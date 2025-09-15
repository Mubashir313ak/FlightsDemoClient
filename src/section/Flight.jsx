"use client";

import { useState, useEffect, useRef } from "react";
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

  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("darkMode");
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });

  const [hasSearched, setHasSearched] = useState(false);

  const searchBarRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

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
    setHasSearched(true);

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

      setTimeout(() => {
        if (searchBarRef.current && hasSearched) {
          const headerHeight = 64;
          const elementPosition =
            searchBarRef.current.getBoundingClientRect().top +
            window.pageYOffset;
          const offsetPosition = elementPosition - headerHeight - 20;

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth",
          });
        }
      }, 500);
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

  const SkeletonLoader = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700"
    >
      <div className="animate-pulse space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded w-1/4"></div>
          <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded w-32"></div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="h-16 bg-gray-300 dark:bg-gray-600 rounded-xl"
            ></div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode
          ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
          : "bg-gradient-to-br from-blue-50 via-white to-indigo-50"
      }`}
    >
      <motion.div
        className={`backdrop-blur-lg border-b sticky top-0 z-40 shadow-sm ${
          darkMode
            ? "bg-gray-900/95 border-gray-700/50"
            : "bg-white/95 border-gray-200/50"
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-600 rounded-2xl shadow-lg flex items-center justify-center transform hover:scale-105 transition-transform duration-200">
                  <svg
                    className="w-7 h-7 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                  </svg>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-900 animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Flight Search
                </h1>
                <p
                  className={`text-sm font-medium ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  Historical Flight Data Analytics
                </p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`relative p-3 rounded-xl border transition-all duration-300 hover:scale-105 group ${
                  darkMode
                    ? "bg-gray-800/80 hover:bg-gray-700 border-gray-600/50"
                    : "bg-gray-100/80 hover:bg-gray-200 border-gray-300/50"
                }`}
                aria-label="Toggle dark mode"
              >
                <div className="relative w-5 h-5">
                  {darkMode ? (
                    <svg
                      className="w-5 h-5 text-yellow-500 transition-all duration-300 group-hover:rotate-12"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707a1 1 0 001.414 0zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-5 h-5 text-indigo-600 transition-all duration-300 group-hover:-rotate-12"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                    </svg>
                  )}
                </div>
              </button>
              {/* <div
                className={`flex items-center gap-2 text-sm px-4 py-2 rounded-full border ${
                  darkMode
                    ? "text-gray-400 bg-gray-800/50 border-gray-600/50"
                    : "text-gray-600 bg-gray-100/50 border-gray-300/50"
                }`}
              >
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-medium">Live Data • Kaggle CSV</span>
              </div> */}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          ref={searchBarRef}
          layout
          transition={{
            layout: {
              duration: 0.8,
              type: "spring",
              damping: 20,
              stiffness: 100,
            },
          }}
          className={`rounded-3xl shadow-xl border p-8 transition-all duration-500 ${
            hasSearched ? "mb-8 transform" : "mb-16"
          } ${
            darkMode
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <h2
              className={`text-2xl font-bold mb-2 ${
                darkMode ? "text-white" : "text-gray-900"
              }`}
            >
              Search Flights
            </h2>
            <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
              Find historical flight data
            </p>
          </motion.div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* From input with suggestions */}
              <div className="relative">
                <label
                  className={`block text-sm font-semibold mb-3 ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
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
                  className={`w-full px-4 py-4 text-lg border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${
                    darkMode
                      ? "border-gray-600 bg-gray-700 text-white placeholder-gray-400"
                      : "border-gray-300 bg-white text-gray-900 placeholder-gray-500"
                  }`}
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
                        className={`absolute z-50 left-0 right-0 border rounded-xl mt-2 shadow-xl max-h-48 overflow-auto ${
                          darkMode
                            ? "bg-gray-800 border-gray-600"
                            : "bg-white border-gray-200"
                        }`}
                      >
                        {fromSuggestions.map((s) => (
                          <li
                            key={s}
                            onMouseDown={() => {
                              setFrom(s);
                              setShowFromSuggestions(false);
                            }}
                            className={`px-4 py-3 cursor-pointer transition-colors duration-150 border-b last:border-b-0 ${
                              darkMode
                                ? "hover:bg-gray-700 border-gray-600 text-white"
                                : "hover:bg-gray-50 border-gray-200 text-gray-900"
                            }`}
                          >
                            <span className="font-medium">{s}</span>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                </AnimatePresence>
              </div>

              {/* To input with suggestions */}
              <div className="relative">
                <label
                  className={`block text-sm font-semibold mb-3 ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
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
                  className={`w-full px-4 py-4 text-lg border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ${
                    darkMode
                      ? "border-gray-600 bg-gray-700 text-white placeholder-gray-400"
                      : "border-gray-300 bg-white text-gray-900 placeholder-gray-500"
                  }`}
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
                        className={`absolute z-50 left-0 right-0 border rounded-xl mt-2 shadow-xl max-h-48 overflow-auto ${
                          darkMode
                            ? "bg-gray-800 border-gray-600"
                            : "bg-white border-gray-200"
                        }`}
                      >
                        {toSuggestions.map((s) => (
                          <li
                            key={s}
                            onMouseDown={() => {
                              setTo(s);
                              setShowToSuggestions(false);
                            }}
                            className={`px-4 py-3 cursor-pointer transition-colors duration-150 border-b last:border-b-0 ${
                              darkMode
                                ? "hover:bg-gray-700 border-gray-600 text-white"
                                : "hover:bg-gray-50 border-gray-200 text-gray-900"
                            }`}
                          >
                            <span className="font-medium">{s}</span>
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
                className="px-12 py-4 bg-indigo-600 text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 border-0 hover:bg-indigo-700"
              >
                {loading ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span className="font-bold text-white">Searching...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="white"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                    <span className="font-bold text-white">Search Flights</span>
                  </div>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>

        {loading && <SkeletonLoader />}

        <AnimatePresence>
          {!loading && results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -20, height: 0 }}
              transition={{ duration: 0.4 }}
              className={`rounded-2xl shadow-lg border p-6 mb-6 ${
                darkMode
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-200"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3
                  className={`text-lg font-bold ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
                  Filter & Sort
                </h3>
                <button
                  onClick={() => setFiltersOpen(!filtersOpen)}
                  className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium transition-colors duration-200"
                >
                  {filtersOpen ? (
                    <>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 15l7-7 7 7"
                        />
                      </svg>
                      Hide Filters
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                      Show Filters
                    </>
                  )}
                </button>
              </div>

              <AnimatePresence>
                {filtersOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="grid grid-cols-1 md:grid-cols-4 gap-4"
                  >
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          darkMode ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Sort By
                      </label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                          darkMode
                            ? "bg-gray-700 border-gray-600 text-white"
                            : "bg-white border-gray-300 text-gray-900"
                        }`}
                      >
                        <option value="price">Price (Low to High)</option>
                        <option value="duration">
                          Duration (Short to Long)
                        </option>
                        <option value="departure">Departure Time</option>
                        <option value="airline">Airline</option>
                      </select>
                    </div>

                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          darkMode ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Airline
                      </label>
                      <input
                        value={filterAirline}
                        onChange={(e) => setFilterAirline(e.target.value)}
                        placeholder="Filter by airline..."
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                          darkMode
                            ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                            : "bg-white border-gray-300 text-gray-900 placeholder-gray-500"
                        }`}
                      />
                    </div>

                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          darkMode ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Date From
                      </label>
                      <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                          darkMode
                            ? "bg-gray-700 border-gray-600 text-white"
                            : "bg-white border-gray-300 text-gray-900"
                        }`}
                      />
                    </div>

                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          darkMode ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Date To
                      </label>
                      <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                          darkMode
                            ? "bg-gray-700 border-gray-600 text-white"
                            : "bg-white border-gray-300 text-gray-900"
                        }`}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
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
                  <h3
                    className={`text-2xl font-bold ${
                      darkMode ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {displayed.length} flights found
                  </h3>
                  <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                    {displayed.length !== total &&
                      `Showing ${displayed.length} of ${total} results`}
                  </p>
                </div>
                <div
                  className={`px-4 py-2 rounded-full font-semibold ${
                    darkMode
                      ? "bg-indigo-900 text-indigo-200"
                      : "bg-indigo-100 text-indigo-800"
                  }`}
                >
                  {from} → {to}
                </div>
              </div>

              {/* Results Table */}
              <div
                className={`rounded-2xl shadow-xl overflow-hidden border ${
                  darkMode
                    ? "bg-gray-800 border-gray-700"
                    : "bg-white border-gray-200"
                }`}
              >
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className={darkMode ? "bg-gray-700" : "bg-gray-50"}>
                      <tr>
                        <th
                          className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${
                            darkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Airline
                        </th>
                        <th
                          className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${
                            darkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Flight
                        </th>
                        <th
                          className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${
                            darkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Route
                        </th>
                        <th
                          className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${
                            darkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Departure
                        </th>
                        <th
                          className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${
                            darkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Arrival
                        </th>
                        <th
                          className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${
                            darkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Duration
                        </th>
                        <th
                          className={`px-6 py-4 text-right text-xs font-bold uppercase tracking-wider ${
                            darkMode ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Price
                        </th>
                      </tr>
                    </thead>
                    <tbody
                      className={`divide-y ${
                        darkMode
                          ? "bg-gray-800 divide-gray-700"
                          : "bg-white divide-gray-200"
                      }`}
                    >
                      {displayed.map((r, index) => (
                        <motion.tr
                          key={r.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                          className={`transition-colors duration-150 ${
                            darkMode ? "hover:bg-gray-700" : "hover:bg-gray-50"
                          }`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div
                              className={`font-semibold ${
                                darkMode ? "text-white" : "text-gray-900"
                              }`}
                            >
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
                              <span
                                className={`font-medium ${
                                  darkMode ? "text-white" : "text-gray-900"
                                }`}
                              >
                                {r.from}
                              </span>
                              <svg
                                className={`w-4 h-4 ${
                                  darkMode ? "text-gray-400" : "text-gray-500"
                                }`}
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
                              <span
                                className={`font-medium ${
                                  darkMode ? "text-white" : "text-gray-900"
                                }`}
                              >
                                {r.to}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div
                              className={`text-sm font-medium ${
                                darkMode ? "text-white" : "text-gray-900"
                              }`}
                            >
                              {r.depart}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div
                              className={`text-sm font-medium ${
                                darkMode ? "text-white" : "text-gray-900"
                              }`}
                            >
                              {r.arrive}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div
                              className={`text-sm ${
                                darkMode ? "text-gray-400" : "text-gray-600"
                              }`}
                            >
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
                <div
                  className={`text-center py-12 rounded-2xl shadow-lg ${
                    darkMode ? "bg-gray-800" : "bg-white"
                  }`}
                >
                  <div className="text-6xl mb-4">🔍</div>
                  <h3
                    className={`text-xl font-semibold mb-2 ${
                      darkMode ? "text-white" : "text-gray-900"
                    }`}
                  >
                    No flights match your filters
                  </h3>
                  <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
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
