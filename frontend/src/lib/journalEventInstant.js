const MONGO_OBJECT_ID_HEX = /^[a-f\d]{24}$/i;

/**
 * MongoDB ObjectId embeds creation time in the first 4 bytes (Unix seconds).
 */
export function objectIdToInstant(id) {
  if (id == null || id === "") return null;
  if (typeof id === "object" && id !== null) {
    const inner = id._id ?? id.id;
    if (inner != null && inner !== id) return objectIdToInstant(inner);
  }
  const hex = String(id);
  if (!MONGO_OBJECT_ID_HEX.test(hex)) return null;
  const seconds = parseInt(hex.slice(0, 8), 16);
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  return new Date(seconds * 1000);
}

function parseApiInstant(value) {
  if (value == null || value === "") return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

const SYNTHETIC_NOW_DRIFT_MS = 180_000; // 3 min — API "fallback now" vs real recent events

/**
 * Journal events use top-level `date`, but the API may set it to request-time `new Date()`
 * when the real field is missing. Prefer ObjectId creation time when `date` tracks "now".
 */
export function resolveJournalEventInstant(event) {
  const parsed = parseApiInstant(event?.date);
  const data = event?.data ?? {};
  const type = event?.type;

  let oidInstant = null;
  if (type === "validation") oidInstant = objectIdToInstant(data.validationId);
  else if (type === "meeting") oidInstant = objectIdToInstant(data.meetingId);
  else if (type === "report") oidInstant = objectIdToInstant(data.reportId);

  if (oidInstant != null) {
    if (parsed == null) return oidInstant;
    const drift = Math.abs(Date.now() - parsed.getTime());
    if (drift < SYNTHETIC_NOW_DRIFT_MS) return oidInstant;
    return parsed;
  }

  return parsed;
}
