import Big from "./big";
import {
  formatPercent,
  formatRatio,
  formatWithSignificantDigits,
} from "./format";

export interface PerspectiveStat {
  /** Dictionary metric key, for example `metric.marathons`. */
  id: string;
  value: string;
  hint?: string;
}

export interface PerspectiveGroup {
  id: "time" | "distance" | "stack";
  headline: string;
  stats: PerspectiveStat[];
}

const SECONDS_PER_YEAR = new Big("31557600");
const UNIVERSE_AGE_SECONDS = new Big("4.351e17");
const MARATHON_METRES = new Big("42195");
const EARTH_CIRCUMFERENCE_METRES = new Big("40075017");
const MOON_DISTANCE_METRES = new Big("384400000");
const BURJ_KHALIFA_METRES = new Big("828");
const EVEREST_METRES = new Big("8848.86");
const KARMAN_LINE_METRES = new Big("100000");
const OBSERVABLE_UNIVERSE_METRES = new Big("8.8e26");
const LIGHT_YEAR_METRES = new Big("9.4607e15");
const BILL_THICKNESS_METRES = new Big("0.0001092");

/** Human-friendly length with automatic unit selection. */
export function formatLength(metres: Big): string {
  if (metres.eq(0)) return "0 mm";
  const absolute = metres.abs();

  if (absolute.lt("0.001")) {
    return `${formatWithSignificantDigits(absolute.times(1_000_000), 3)} µm`;
  }
  if (absolute.lt(1)) {
    return `${formatWithSignificantDigits(absolute.times(1000), 3)} mm`;
  }
  if (absolute.lt(1000)) {
    return `${formatWithSignificantDigits(absolute, 3)} m`;
  }
  if (absolute.lt("1e9")) {
    return `${formatWithSignificantDigits(absolute.div(1000), 3)} km`;
  }
  if (absolute.lt("1e12")) {
    return `${formatWithSignificantDigits(absolute.div("1e6"), 3)} million km`;
  }
  if (absolute.lt("1e16")) {
    return `${formatWithSignificantDigits(absolute.div("1.495978707e11"), 3)} AU`;
  }
  if (absolute.lt("1e22")) {
    return `${formatWithSignificantDigits(absolute.div(LIGHT_YEAR_METRES), 3)} light-years`;
  }
  return `${formatWithSignificantDigits(absolute, 3)} m`;
}

function timeHeadline(seconds: Big): string {
  const years = seconds.div(SECONDS_PER_YEAR);
  const days = seconds.div(86400);
  const hours = seconds.div(3600);
  const minutes = seconds.div(60);

  if (years.gte(1)) return `${formatWithSignificantDigits(years, 3)} years`;
  if (days.gte(1)) return `${formatWithSignificantDigits(days, 3)} days`;
  if (hours.gte(1)) return `${formatWithSignificantDigits(hours, 3)} hours`;
  if (minutes.gte(1)) return `${formatWithSignificantDigits(minutes, 3)} minutes`;
  return `${formatWithSignificantDigits(seconds, 3)} seconds`;
}

export function getRelativisticReport(value: Big): PerspectiveGroup[] {
  const absolute = value.abs();
  const seconds = absolute;

  const years = seconds.div(SECONDS_PER_YEAR);
  const days = seconds.div(86400);
  const hours = seconds.div(3600);
  const ageRatio = seconds.div(UNIVERSE_AGE_SECONDS);

  const time: PerspectiveGroup = {
    id: "time",
    headline: timeHeadline(seconds),
    stats: [
      { id: "metric.years", value: formatWithSignificantDigits(years, 4) },
      { id: "metric.days", value: formatWithSignificantDigits(days, 4) },
      { id: "metric.hours", value: formatWithSignificantDigits(hours, 4) },
      { id: "metric.universeAge", value: formatPercent(ageRatio) },
    ],
  };

  const metres = absolute.div(1000);
  const distance: PerspectiveGroup = {
    id: "distance",
    headline: formatLength(metres),
    stats: [
      {
        id: "metric.marathons",
        value: formatRatio(metres.div(MARATHON_METRES)),
      },
      {
        id: "metric.earthCircumferences",
        value: formatRatio(metres.div(EARTH_CIRCUMFERENCE_METRES)),
      },
      {
        id: "metric.moonTrips",
        value: formatRatio(metres.div(MOON_DISTANCE_METRES)),
      },
      {
        id: "metric.asMetres",
        value: formatLength(absolute),
      },
    ],
  };

  const stackHeight = absolute.times(BILL_THICKNESS_METRES);
  const cosmicStackStat: PerspectiveStat = stackHeight.gt("1e24")
    ? {
        id: "metric.observableUniverse",
        value: formatRatio(stackHeight.div(OBSERVABLE_UNIVERSE_METRES)),
      }
    : {
        id: "metric.lightYears",
        value: formatRatio(stackHeight.div(LIGHT_YEAR_METRES)),
      };

  const stack: PerspectiveGroup = {
    id: "stack",
    headline: formatLength(stackHeight),
    stats: [
      {
        id: "metric.burjKhalifa",
        value: formatRatio(stackHeight.div(BURJ_KHALIFA_METRES)),
      },
      {
        id: "metric.everest",
        value: formatRatio(stackHeight.div(EVEREST_METRES)),
      },
      {
        id: "metric.karmanLine",
        value: formatRatio(stackHeight.div(KARMAN_LINE_METRES)),
      },
      cosmicStackStat,
    ],
  };

  return [time, distance, stack];
}
