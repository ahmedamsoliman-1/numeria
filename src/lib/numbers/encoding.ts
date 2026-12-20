import Big from "./big";

export interface IntegerEncoding {
  sign: "-" | "";
  magnitude: bigint;
  binary: string;
  octal: string;
  hexadecimal: string;
  bitLength: number;
  byteLength: number;
}

export function encodeInteger(value: bigint | null): IntegerEncoding | null {
  if (value === null) return null;

  const negative = value < 0n;
  const magnitude = negative ? -value : value;
  const binary = magnitude.toString(2);

  return {
    sign: negative ? "-" : "",
    magnitude,
    binary,
    octal: magnitude.toString(8),
    hexadecimal: magnitude.toString(16).toUpperCase(),
    bitLength: binary.length,
    byteLength: Math.ceil(binary.length / 8),
  };
}

export interface TimestampInfo {
  /** The integer value interpreted as seconds since the Unix epoch. */
  seconds: string;
  status: "valid" | "out-of-range" | "invalid";
  /** Full UTC datetime, e.g. "Wednesday, 28 February 2052 at 06:22:25 UTC". */
  label: string | null;
  iso: string | null;
  /** Seconds from epoch, formatted for display. */
  sinceEpoch: string;
  /** A secondary reading if the value also fits as milliseconds. */
  asMilliseconds: string | null;
  message: string | null;
}

const MIN_EPOCH_SECONDS = -62135596800; // 0001-01-01T00:00:00Z
const MAX_EPOCH_SECONDS = 253402300799; // 9999-12-31T23:59:59Z
const MAX_MILLISECONDS = 253402300799000;

let utcFormatter: Intl.DateTimeFormat | null = null;
function getUtcFormatter(): Intl.DateTimeFormat {
  if (!utcFormatter) {
    utcFormatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "UTC",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZoneName: "short",
    });
  }
  return utcFormatter;
}

function formatDate(seconds: number): { label: string; iso: string } | null {
  try {
    const date = new Date(seconds * 1000);
    if (Number.isNaN(date.getTime())) return null;
    return {
      label: getUtcFormatter().format(date),
      iso: date.toISOString(),
    };
  } catch {
    return null;
  }
}

function secondsToYears(seconds: Big): Big {
  return seconds.div("31557600");
}

export function timestampPreview(value: Big): TimestampInfo {
  const seconds = value;
  const validRange =
    seconds.gte(MIN_EPOCH_SECONDS) && seconds.lte(MAX_EPOCH_SECONDS);

  if (validRange && seconds.mod(1).eq(0)) {
    const numeric = Number(seconds.toFixed(0));
    const formatted = formatDate(numeric);
    if (formatted) {
      return {
        seconds: seconds.toFixed(0),
        status: "valid",
        label: formatted.label,
        iso: formatted.iso,
        sinceEpoch: seconds.toFixed(0),
        asMilliseconds: null,
        message: null,
      };
    }
  }

  // Maybe the value reads naturally as milliseconds.
  if (seconds.abs().lte(MAX_MILLISECONDS) && seconds.mod(1).eq(0)) {
    const asSeconds = seconds.div(1000);
    const numeric = Number(asSeconds.toFixed(0));
    const formatted = formatDate(numeric);
    if (formatted) {
      return {
        seconds: seconds.toFixed(0),
        status: "out-of-range",
        label: null,
        iso: null,
        sinceEpoch: seconds.toFixed(0),
        asMilliseconds: formatted.label,
        message: "outside_seconds_window",
      };
    }
  }

  return {
    seconds: seconds.toFixed(0),
    status: "out-of-range",
    label: null,
    iso: null,
    sinceEpoch: seconds.toFixed(0),
    asMilliseconds: null,
    message: "outside_window",
  };
}

export function epochYears(value: Big): string {
  return secondsToYears(value).toFixed(0);
}
