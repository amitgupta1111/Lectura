/**
 * Parses a date input (expected "YYYY-MM-DD" or ISO string) into a canonical
 * UTC midnight Date so same-day comparisons and MongoDB compound unique indexes
 * always match regardless of timezone.
 */
const parseDateOnly = (input) => {
  if (!input) return null;

  if (input instanceof Date && !Number.isNaN(input.getTime())) {
    return new Date(
      Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate())
    );
  }

  const str = String(input).trim();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return parsed;
};

const formatDateOnly = (date) => {
  const parsed = parseDateOnly(date);
  if (!parsed) return '';
  return parsed.toISOString().slice(0, 10);
};

module.exports = { parseDateOnly, formatDateOnly };
