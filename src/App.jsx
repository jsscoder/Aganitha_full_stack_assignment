import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [numFound, setNumFound] = useState(0);
  const [selected, setSelected] = useState(null);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bf_favs") || "[]");
    } catch {
      return [];
    }
  });

  const controllerRef = useRef(null);
  const debounceRef = useRef(null);

  // persist favorites
  useEffect(() => {
    localStorage.setItem("bf_favs", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setNumFound(0);
      setError(null);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchResults(query, page);
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (controllerRef.current) controllerRef.current.abort();
    };
  }, [query, page]);

  async function fetchResults(q, p = 1) {
    try {
      setLoading(true);
      setError(null);
      if (controllerRef.current) controllerRef.current.abort();
      controllerRef.current = new AbortController();

      const res = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&page=${p}`,
        { signal: controllerRef.current.signal }
      );
      if (!res.ok) throw new Error("Network error");
      const data = await res.json();

      setResults(data.docs || []);
      setNumFound(data.numFound || 0);
    } catch (e) {
      if (e.name !== "AbortError") setError(e.message || "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }

  const coverUrl = (doc) =>
    doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : doc.isbn?.[0]
      ? `https://covers.openlibrary.org/b/isbn/${doc.isbn[0]}-M.jpg`
      : null;

  const toggleFavorite = (doc) => {
    const id = doc.key || doc.cover_edition_key || doc.title;
    setFavorites((prev) => {
      const exists = prev.find((f) => f.id === id);
      if (exists) return prev.filter((f) => f.id !== id);
      return [
        {
          id,
          title: doc.title,
          author_name: doc.author_name,
          cover_i: doc.cover_i,
          year: doc.first_publish_year,
        },
        ...prev,
      ];
    });
  };

  const isFavorite = (doc) => {
    const id = doc.key || doc.cover_edition_key || doc.title;
    return !!favorites.find((f) => f.id === id);
  };

  const totalPages = Math.max(1, Math.ceil(numFound / 100));

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white text-gray-900 p-4 md:p-8 font-sans transition-all">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            📚 BookFinder
            <span className="text-sm text-gray-500">
              — powered by Open Library
            </span>
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Find books instantly. Save your favorites.
          </p>
        </header>

        {/* Search bar */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <input
            value={query}
            onChange={(e) => {
              setPage(1);
              setQuery(e.target.value);
            }}
            placeholder="Search by title, author, or ISBN..."
            className="flex-1 p-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              onClick={() => {
                setQuery("");
                setResults([]);
                setNumFound(0);
                setPage(1);
              }}
              className="px-4 py-2 bg-white border rounded-xl hover:bg-gray-50"
            >
              Clear
            </button>
            <button
              onClick={() => {
                const samples = [
                  "Dune",
                  "Clean Code",
                  "Harry Potter",
                  "The Hobbit",
                  "Artificial Intelligence",
                ];
                setQuery(samples[Math.floor(Math.random() * samples.length)]);
                setPage(1);
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
            >
              I'm Feeling Lucky
            </button>
          </div>
        </div>

        {/* Pagination & Status */}
        <div className="flex justify-between items-center text-sm text-gray-700 mb-3">
          {loading ? "Loading..." : `${numFound.toLocaleString()} results`}
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
            >
              Prev
            </button>
            <span className="px-2">
              Page {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
            >
              Next
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 bg-red-100 text-red-700 p-3 rounded-lg">
            {error}{" "}
            <button
              onClick={() => fetchResults(query, page)}
              className="underline text-sm ml-2"
            >
              Retry
            </button>
          </div>
        )}

        {/* Results Grid */}
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {!loading && results.length === 0 && query && (
            <div className="col-span-full text-gray-500 text-center py-10">
              No books found.
            </div>
          )}

          {loading &&
            Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse bg-gray-100 h-60 rounded-xl"
              />
            ))}

          {results.map((doc) => (
            <motion.article
              key={doc.key}
              whileHover={{ scale: 1.02 }}
              className="bg-white rounded-xl p-3 shadow-sm hover:shadow-md transition flex flex-col"
            >
              <div
                className="cursor-pointer flex-1"
                onClick={() => setSelected(doc)}
              >
                <div className="w-full h-44 bg-gray-100 rounded-md overflow-hidden mb-2">
                  {coverUrl(doc) ? (
                    <img
                      src={coverUrl(doc)}
                      alt={`Cover of ${doc.title}`}
                      className="object-cover w-full h-full"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400 text-xs">
                      No cover
                    </div>
                  )}
                </div>
                <h3 className="font-semibold text-sm line-clamp-2">
                  {doc.title}
                </h3>
                <p className="text-xs text-gray-600">
                  {(doc.author_name || []).slice(0, 2).join(", ")}
                </p>
                <p className="text-xs text-gray-500">
                  {doc.first_publish_year || "—"}
                </p>
              </div>

              <div className="mt-3 flex justify-between items-center">
                <button
                  onClick={() => toggleFavorite(doc)}
                  className={`px-2 py-1 border text-sm rounded ${
                    isFavorite(doc)
                      ? "bg-yellow-200 border-yellow-300"
                      : "hover:bg-gray-50"
                  }`}
                >
                  {isFavorite(doc) ? "★ Saved" : "☆ Save"}
                </button>
                <button
                  onClick={() => setSelected(doc)}
                  className="px-2 py-1 border text-sm rounded hover:bg-gray-50"
                >
                  Details
                </button>
              </div>
            </motion.article>
          ))}
        </section>

        {/* Favorites */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold mb-3">Favorites</h2>
          {favorites.length === 0 ? (
            <div className="text-sm text-gray-500">
              No favorites yet. Save books to see them here.
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {favorites.map((f) => (
                <div
                  key={f.id}
                  className="min-w-[150px] bg-white border rounded-xl p-2 shadow-sm flex-shrink-0 hover:shadow-md"
                >
                  <div className="h-28 rounded overflow-hidden bg-gray-100 mb-2">
                    {f.cover_i ? (
                      <img
                        src={`https://covers.openlibrary.org/b/id/${f.cover_i}-M.jpg`}
                        alt={f.title}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-xs text-gray-400">
                        No cover
                      </div>
                    )}
                  </div>
                  <div className="text-sm font-medium truncate">{f.title}</div>
                  <div className="text-xs text-gray-600 truncate">
                    {(f.author_name || []).slice(0, 1).join(", ")}
                  </div>
                  <button
                    onClick={() =>
                      setFavorites((prev) =>
                        prev.filter((x) => x.id !== f.id)
                      )
                    }
                    className="text-xs mt-2 px-2 py-1 border rounded hover:bg-gray-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Details Modal */}
        <AnimatePresence>
          {selected && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div
                onClick={() => setSelected(null)}
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              />
              <motion.div
                initial={{ y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 80, opacity: 0 }}
                className="relative bg-white rounded-xl p-6 w-full max-w-3xl shadow-xl z-10 max-h-[85vh] overflow-y-auto"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold">{selected.title}</h3>
                    <p className="text-sm text-gray-600">
                      {(selected.author_name || []).join(", ")}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    className="text-gray-500 hover:text-gray-800 text-sm"
                  >
                    ✕
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <div className="h-60 bg-gray-100 rounded overflow-hidden mb-3">
                      {coverUrl(selected) ? (
                        <img
                          src={coverUrl(selected)}
                          alt={selected.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="h-full flex items-center justify-center text-gray-400">
                          No cover
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => toggleFavorite(selected)}
                      className="px-3 py-2 border rounded mr-2 hover:bg-gray-50"
                    >
                      {isFavorite(selected) ? "Unfavorite" : "Save"}
                    </button>
                    <a
                      href={`https://openlibrary.org${selected.key}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 border rounded hover:bg-gray-50"
                    >
                      Open Library ↗
                    </a>
                  </div>

                  <div className="md:col-span-2 text-sm text-gray-700">
                    <p className="mb-2">
                      <strong>Subjects:</strong>{" "}
                      {(selected.subject || selected.subjects || [])
                        .slice(0, 8)
                        .join(", ") || "—"}
                    </p>
                    <p className="mb-2">
                      <strong>Publisher(s):</strong>{" "}
                      {(selected.publisher || []).slice(0, 6).join(", ") || "—"}
                    </p>
                    <p className="mb-2">
                      <strong>ISBNs:</strong>{" "}
                      {(selected.isbn || []).slice(0, 10).join(", ") || "—"}
                    </p>
                    <p className="mt-4">
                      <strong>Description:</strong>{" "}
                      {selected.first_sentence ||
                        selected.subtitle ||
                        "No description available."}
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-10 text-xs text-gray-500 text-center">
          © 2025 BookFinder • Built with ❤️ using React + TailwindCSS
        </footer>
      </div>
    </div>
  );
}
