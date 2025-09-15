"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Enhanced AIRPORTS list with more realistic data
const AIRPORTS = [
  { code: "JFK", name: "John F. Kennedy International", city: "New York" },
  { code: "LAX", name: "Los Angeles International", city: "Los Angeles" },
  { code: "ORD", name: "O'Hare International", city: "Chicago" },
  { code: "SFO", name: "San Francisco International", city: "San Francisco" },
  { code: "LHR", name: "Heathrow", city: "London" },
  { code: "DXB", name: "Dubai International", city: "Dubai" },
  { code: "KHI", name: "Jinnah International", city: "Karachi" },
  { code: "ISB", name: "Islamabad International", city: "Islamabad" },
  { code: "LHE", name: "Allama Iqbal International", city: "Lahore" },
  { code: "HND", name: "Haneda", city: "Tokyo" },
  { code: "CDG", name: "Charles de Gaulle", city: "Paris" },
  { code: "BRU", name: "Brussels Airport", city: "Brussels" },
  { code: "ANR", name: "Antwerp International", city: "Antwerp" },
  { code: "MIA", name: "Miami International", city: "Miami" },
  { code: "SEA", name: "Seattle-Tacoma International", city: "Seattle" },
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
  const [filteredResults, setFilteredResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [searchCompleted, setSearchCompleted] = useState(false);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filterAirline, setFilterAirline] = useState("");
  const [filterPriceMin, setFilterPriceMin] = useState("");
  const [filterPriceMax, setFilterPriceMax] = useState("");
  const [filterDuration, setFilterDuration] = useState("");
  const [sortBy, setSortBy] = useState("price");

  const searchBarRef = useRef(null);
  const resultsRef = useRef(null);

  useEffect(() => {
    const q = from.trim().toLowerCase();
    if (!q) return setFromSuggestions([]);
    setFromSuggestions(
      AIRPORTS.filter(
        (a) =>
          a.code.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.city.toLowerCase().includes(q)
      ).slice(0, 6)
    );
  }, [from]);

  useEffect(() => {
    const q = to.trim().toLowerCase();
    if (!q) return setToSuggestions([]);
    setToSuggestions(
      AIRPORTS.filter(
        (a) =>
          a.code.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.city.toLowerCase().includes(q)
      ).slice(0, 6)
    );
  }, [to]);

  useEffect(() => {
    let filtered = [...results];

    // Apply filters
    if (filterAirline) {
      filtered = filtered.filter((r) =>
        r.airline.toLowerCase().includes(filterAirline.toLowerCase())
      );
    }

    if (filterPriceMin) {
      filtered = filtered.filter(
        (r) => r.price >= Number.parseInt(filterPriceMin)
      );
    }

    if (filterPriceMax) {
      filtered = filtered.filter(
        (r) => r.price <= Number.parseInt(filterPriceMax)
      );
    }

    if (filterDuration) {
      const maxDuration = Number.parseInt(filterDuration) * 60; // Convert hours to minutes
      filtered = filtered.filter((r) => r.durationMin <= maxDuration);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price":
          return a.price - b.price;
        case "duration":
          return a.durationMin - b.durationMin;
        case "departure":
          return new Date(a.depart) - new Date(b.depart);
        case "airline":
          return a.airline.localeCompare(b.airline);
        default:
          return 0;
      }
    });

    setFilteredResults(filtered);
  }, [
    results,
    filterAirline,
    filterPriceMin,
    filterPriceMax,
    filterDuration,
    sortBy,
  ]);

  async function onSearch(e) {
    e && e.preventDefault();
    if (!from || !to) return;

    setLoading(true);
    setResults([]);
    setTotal(0);
    setSearchCompleted(false);

    setTimeout(() => {
      const mockResults = [
        {
          id: 1,
          airline: "Emirates",
          flightNumber: "EK205",
          from: from,
          to: to,
          depart: "08:30",
          arrive: "14:45",
          durationMin: 375,
          price: 850,
          date: "2024-03-15",
        },
        {
          id: 2,
          airline: "Qatar Airways",
          flightNumber: "QR123",
          from: from,
          to: to,
          depart: "10:15",
          arrive: "16:20",
          durationMin: 365,
          price: 920,
          date: "2024-03-15",
        },
        {
          id: 3,
          airline: "Turkish Airlines",
          flightNumber: "TK456",
          from: from,
          to: to,
          depart: "12:00",
          arrive: "18:30",
          durationMin: 390,
          price: 780,
          date: "2024-03-15",
        },
        {
          id: 4,
          airline: "Lufthansa",
          flightNumber: "LH789",
          from: from,
          to: to,
          depart: "15:45",
          arrive: "22:10",
          durationMin: 385,
          price: 1050,
          date: "2024-03-15",
        },
        {
          id: 5,
          airline: "British Airways",
          flightNumber: "BA321",
          from: from,
          to: to,
          depart: "18:20",
          arrive: "00:45+1",
          durationMin: 385,
          price: 995,
          date: "2024-03-15",
        },
      ];

      setResults(mockResults);
      setTotal(mockResults.length);
      setLoading(false);
      setSearchCompleted(true);
      setFiltersOpen(true);

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 600);
    }, 1500);
  }

  const clearFilters = () => {
    setFilterAirline("");
    setFilterPriceMin("");
    setFilterPriceMax("");
    setFilterDuration("");
    setSortBy("price");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  FlightFinder
                </h1>
                <p className="text-sm text-gray-600">
                  Search and compare flights worldwide
                </p>
              </div>
            </div>
            <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              Historical Flight Data
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <motion.div
          ref={searchBarRef}
          layout
          transition={{
            layout: { duration: 0.6, type: "spring", bounce: 0.2 },
          }}
          className={`bg-white rounded-2xl shadow-xl border border-gray-100 p-6 ${
            searchCompleted ? "mb-8" : "mb-16"
          }`}
          style={{
            position: searchCompleted ? "sticky" : "static",
            top: searchCompleted ? "20px" : "auto",
            zIndex: searchCompleted ? 10 : "auto",
          }}
        >
          <motion.form onSubmit={onSearch} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <svg
                    className="w-4 h-4 inline mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  From
                </label>
                <input
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  onFocus={() => setShowFromSuggestions(true)}
                  onBlur={() =>
                    setTimeout(() => setShowFromSuggestions(false), 200)
                  }
                  placeholder="Enter departure city or airport code"
                  className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors text-lg text-black"
                />

                <AnimatePresence>
                  {showFromSuggestions && from.trim() && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      className="absolute z-50 left-0 right-0 bg-white border-2 border-gray-200 rounded-xl mt-2 shadow-xl max-h-64 overflow-auto"
                    >
                      {fromSuggestions.length ? (
                        fromSuggestions.map((airport) => (
                          <div
                            key={airport.code}
                            onMouseDown={() => setFrom(airport.code)}
                            className="p-4 cursor-pointer hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                          >
                            <div className="font-semibold text-gray-900">
                              {airport.code}
                            </div>
                            <div className="text-sm text-gray-600">
                              {airport.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {airport.city}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-gray-500 text-center">
                          No airports found
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <svg
                    className="w-4 h-4 inline mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  To
                </label>
                <input
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  onFocus={() => setShowToSuggestions(true)}
                  onBlur={() =>
                    setTimeout(() => setShowToSuggestions(false), 200)
                  }
                  placeholder="Enter destination city or airport code"
                  className="w-full p-4 rounded-xl border-2 text-black border-gray-200 focus:border-blue-500 focus:outline-none transition-colors text-lg"
                />
                <AnimatePresence>
                  {showToSuggestions && to.trim() && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      className="absolute z-50 left-0 right-0 bg-white border-2 border-gray-200 rounded-xl mt-2 shadow-xl max-h-64 overflow-auto"
                    >
                      {toSuggestions.length ? (
                        toSuggestions.map((airport) => (
                          <div
                            key={airport.code}
                            onMouseDown={() => setTo(airport.code)}
                            className="p-4 cursor-pointer hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                          >
                            <div className="font-semibold text-gray-900">
                              {airport.code}
                            </div>
                            <div className="text-sm text-gray-600">
                              {airport.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {airport.city}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-gray-500 text-center">
                          No airports found
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex justify-center">
              <motion.button
                type="submit"
                disabled={loading || !from || !to}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-3"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Searching Flights...
                  </>
                ) : (
                  <>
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
                  </>
                )}
              </motion.button>
            </div>
          </motion.form>
        </motion.div>

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="inline-flex items-center gap-3 bg-white rounded-xl px-6 py-4 shadow-lg">
              <svg
                className="animate-spin w-6 h-6 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span className="text-lg font-medium text-gray-700">
                Searching for the best flights...
              </span>
            </div>
          </motion.div>
        )}

        {!loading && results.length > 0 && (
          <motion.div
            ref={resultsRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            {/* Results header with filters */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {filteredResults.length} flights found
                  </h2>
                  <p className="text-gray-600">
                    From {from} to {to}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="price">Sort by Price</option>
                    <option value="duration">Sort by Duration</option>
                    <option value="departure">Sort by Departure</option>
                    <option value="airline">Sort by Airline</option>
                  </select>

                  <button
                    onClick={() => setFiltersOpen(!filtersOpen)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center gap-2"
                  >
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
                        d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z"
                      />
                    </svg>
                    Filters
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {filtersOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-gray-200 pt-6 overflow-hidden"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Airline
                        </label>
                        <input
                          type="text"
                          value={filterAirline}
                          onChange={(e) => setFilterAirline(e.target.value)}
                          placeholder="Filter by airline"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Min Price ($)
                        </label>
                        <input
                          type="number"
                          value={filterPriceMin}
                          onChange={(e) => setFilterPriceMin(e.target.value)}
                          placeholder="0"
                          className="text-black w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Max Price ($)
                        </label>
                        <input
                          type="number"
                          value={filterPriceMax}
                          onChange={(e) => setFilterPriceMax(e.target.value)}
                          placeholder="9999"
                          className="text-black w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Max Duration (hours)
                        </label>
                        <input
                          type="number"
                          value={filterDuration}
                          onChange={(e) => setFilterDuration(e.target.value)}
                          placeholder="24"
                          className="text-black w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={clearFilters}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        Clear all filters
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Airline
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Flight
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Route
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Departure
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Arrival
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Duration
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                        Price
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredResults.map((flight, index) => (
                      <motion.tr
                        key={flight.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="hover:bg-blue-50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                              {flight.airline.charAt(0)}
                            </div>
                            <span className="font-medium text-gray-900">
                              {flight.airline}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-700">
                          {flight.flightNumber}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm">
                            <span className="font-medium">{flight.from}</span>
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
                            <span className="font-medium">{flight.to}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {flight.depart}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {flight.arrive}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {Math.floor(flight.durationMin / 60)}h{" "}
                          {flight.durationMin % 60}m
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-lg font-bold text-green-600">
                            ${flight.price}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {filteredResults.length === 0 && (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <svg
                  className="w-16 h-16 text-gray-400 mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0118 12a8 8 0 10-8 8 7.962 7.962 0 01-5.291-2z"
                  />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No flights match your filters
                </h3>
                <p className="text-gray-600">
                  Try adjusting your filter criteria to see more results.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
