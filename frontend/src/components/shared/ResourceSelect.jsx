// components/shared/ResourceSelect.jsx

import { useState, useEffect, useRef } from "react";
import { ChevronDown, X, Check, Search, Loader } from "lucide-react";
import { cn } from "../../lib/utils";

/**
 * ResourceSelect — reusable async select component
 *
 * @param {Function}         fetchFn       - async function that returns items[]
 * @param {string}           labelKey      - key to display as label (e.g. "title")
 * @param {string}           [valueKey]    - key to use as value (default: "_id")
 * @param {string}           [placeholder] - placeholder text
 * @param {string}           [label]       - field label above the select
 * @param {boolean}          [multi]       - allow multiple selections
 * @param {string|string[]}  [value]       - controlled value (id or ids[])
 * @param {Function}         onChange      - called with selected id or ids[]
 * @param {string}           [className]   - additional CSS classes
 * @param {boolean}          [disabled]    - disable the select
 */
export default function ResourceSelect({
  fetchFn,
  items: itemsProp,     // ← items passés directement (priorité sur fetchFn)
  labelKey      = "title",
  valueKey      = "_id",
  placeholder   = "Select...",
  label,
  multi         = false,
  value,
  onChange,
  className,
  disabled      = false,
}) {
  // ── fetched items from API ────────────────────────────────────
  // si itemsProp est fourni, on l'utilise directement sans fetch
  const [items,   setItems]   = useState(itemsProp || []);
  const [loading, setLoading] = useState(itemsProp ? false : true);
  const [error,   setError]   = useState("");
  // ── dropdown open/close ───────────────────────────────────────
  const [isOpen,  setIsOpen]  = useState(false);

  // ── search filter inside the dropdown ────────────────────────
  const [search,  setSearch]  = useState("");

  // ── ref to detect clicks outside → close dropdown ────────────
  const containerRef = useRef(null);

  // ── fetch items on mount ──────────────────────────────────────
  // ── sync items quand itemsProp change (selects cascadants) ────
  useEffect(() => {
    if (itemsProp !== undefined) {
      setItems(itemsProp || []);
      setLoading(false);
    }
  }, [itemsProp]);

  // ── fetch items on mount — seulement si pas de itemsProp ──────
  useEffect(() => {
    if (itemsProp !== undefined) return; // items gérés via prop
    if (!fetchFn) return;
    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await fetchFn();
        setItems(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // ── close dropdown when clicking outside ─────────────────────
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ── helpers ───────────────────────────────────────────────────

  // normalize value to always work as array internally
  const selectedIds = multi
    ? (Array.isArray(value) ? value : [])
    : (value ? [value] : []);

  const isSelected = (item) =>
    selectedIds.includes(item[valueKey]);

  // filter items by search text
  const filtered = items.filter((item) =>
    String(item[labelKey] ?? "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // get display label for selected item(s) in trigger button
  const getDisplayLabel = () => {
    if (selectedIds.length === 0) return null;
    if (multi) {
      // "Project A, Project B"
      return items
        .filter((i) => selectedIds.includes(i[valueKey]))
        .map((i) => i[labelKey])
        .join(", ");
    }
    const found = items.find((i) => i[valueKey] === value);
    return found ? found[labelKey] : null;
  };

  // ── selection handlers ────────────────────────────────────────

  const handleSelect = (item) => {
    const id = item[valueKey];

    if (multi) {
      // toggle: add if not selected, remove if already selected
      const next = isSelected(item)
        ? selectedIds.filter((v) => v !== id)
        : [...selectedIds, id];
      onChange(next);
    } else {
      // single: select and close
      onChange(id);
      setIsOpen(false);
      setSearch("");
    }
  };

  // remove one tag in multi mode
  const handleRemoveTag = (e, id) => {
    e.stopPropagation(); // don't open the dropdown
    onChange(selectedIds.filter((v) => v !== id));
  };

  // clear all selections
  const handleClear = (e) => {
    e.stopPropagation();
    onChange(multi ? [] : null);
  };

  const displayLabel = getDisplayLabel();
  const hasValue     = selectedIds.length > 0;

  // ── render ────────────────────────────────────────────────────
  return (
    <div ref={containerRef} className={cn("relative flex flex-col gap-1.5", className)}>

      {/* ── Field label ──────────────────────────────────────── */}
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      {/* ── Trigger button ───────────────────────────────────── */}
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => setIsOpen((o) => !o)}
        className={cn(
          "w-full min-h-9 px-3 py-1.5 rounded-lg border border-gray-200 bg-white",
          "flex items-center justify-between gap-2 text-sm text-left",
          "transition-colors duration-150 outline-none",
          "focus:ring-2 focus:ring-primary-300 focus:border-primary-400",
          isOpen && "ring-2 ring-primary-300 border-primary-400",
          (disabled || loading) && "opacity-50 cursor-not-allowed bg-gray-50",
          !disabled && !loading && "cursor-pointer hover:border-gray-300"
        )}
      >
        {/* ── Selected value display ──────────────────────── */}
        <span className="flex-1 flex flex-wrap items-center gap-1.5 min-w-0">
          {loading && (
            <span className="flex items-center gap-1.5 text-gray-400">
              <Loader className="h-3.5 w-3.5 animate-spin" />
              Loading...
            </span>
          )}

          {/* ── Multi mode : tags ────────────────────────── */}
          {!loading && multi && selectedIds.length > 0 &&
            items
              .filter((i) => selectedIds.includes(i[valueKey]))
              .map((item) => (
                <span
                  key={item[valueKey]}
                  className="inline-flex items-center gap-1 bg-primary-50
                    text-primary-800 text-xs px-2 py-0.5 rounded-md
                    font-medium"
                >
                  {item[labelKey]}
                  <button
                    type="button"
                    onClick={(e) => handleRemoveTag(e, item[valueKey])}
                    className="hover:text-primary-600 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))
          }

          {/* ── Single mode or empty ─────────────────────── */}
          {!loading && (!multi || selectedIds.length === 0) && (
            <span className={cn(
              "truncate",
              hasValue ? "text-gray-900" : "text-gray-400"
            )}>
              {!multi && displayLabel
                ? displayLabel
                : !hasValue
                  ? placeholder
                  : null}
            </span>
          )}

          {/* ── Multi with no selection ──────────────────── */}
          {!loading && multi && selectedIds.length === 0 && (
            <span className="text-gray-400">{placeholder}</span>
          )}
        </span>

        {/* ── Right icons ────────────────────────────────── */}
        <span className="flex items-center gap-1 flex-shrink-0">
          {/* Clear button — only when something is selected */}
          {hasValue && !loading && (
            <span
              role="button"
              onClick={handleClear}
              className="p-0.5 rounded hover:bg-gray-100
                text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
          <ChevronDown className={cn(
            "h-4 w-4 text-gray-400 transition-transform duration-150",
            isOpen && "rotate-180"
          )} />
        </span>
      </button>

      {/* ── Error message ────────────────────────────────────── */}
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}

      {/* ── Dropdown ─────────────────────────────────────────── */}
      {isOpen && !loading && (
        <div className="absolute top-full left-0 right-0 mt-1 z-50
          bg-white border border-gray-200 rounded-xl shadow-lg
          overflow-hidden">

          {/* ── Search input inside dropdown ─────────────── */}
          <div className="p-2 border-b border-gray-100">
            <div className="flex items-center gap-2 px-2 py-1.5
              rounded-lg bg-gray-50 border border-gray-200">
              <Search className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="flex-1 text-sm bg-transparent outline-none
                  text-gray-900 placeholder:text-gray-400"
                autoFocus
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* ── Options list ─────────────────────────────── */}
          <ul className="max-h-52 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-6 text-center text-sm text-gray-400">
                No results found
              </li>
            ) : (
              filtered.map((item) => {
                const selected = isSelected(item);
                return (
                  <li
                    key={item[valueKey]}
                    onClick={() => handleSelect(item)}
                    className={cn(
                      "flex items-center justify-between px-3 py-2",
                      "text-sm cursor-pointer transition-colors duration-100",
                      selected
                        ? "bg-primary-50 text-primary-800"
                        : "text-gray-700 hover:bg-gray-50"
                    )}
                  >
                    <span className="truncate">{item[labelKey]}</span>
                    {/* Checkmark for selected item */}
                    {selected && (
                      <Check className="h-4 w-4 text-primary-600 flex-shrink-0 ml-2" />
                    )}
                  </li>
                );
              })
            )}
          </ul>

          {/* ── Multi mode footer ────────────────────────── */}
          {multi && selectedIds.length > 0 && (
            <div className="px-3 py-2 border-t border-gray-100
              bg-gray-50 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {selectedIds.length} selected
              </span>
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-red-500 hover:text-red-700
                  transition-colors font-medium"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}