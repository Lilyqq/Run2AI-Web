// =====================================
// Utils
// =====================================

function formatDuration(totalSeconds) {
    if (totalSeconds == null) return "N/A";

    const seconds = Math.round(totalSeconds);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
        return [
            hours,
            String(minutes).padStart(2, "0"),
            String(remainingSeconds).padStart(2, "0")
        ].join(":");
    }

    return [
        minutes,
        String(remainingSeconds).padStart(2, "0")
    ].join(":");
}


function formatPace(speedMetersPerSecond) {
    if (!speedMetersPerSecond || speedMetersPerSecond <= 0) {
        return "N/A";
    }

    const totalSecondsPerKm = Math.round(
        1000 / speedMetersPerSecond
    );

    const minutes = Math.floor(totalSecondsPerKm / 60);
    const seconds = totalSecondsPerKm % 60;

    return `${minutes}:${String(seconds).padStart(2, "0")}`;
}


function formatNumber(value, digits = 0) {
    if (value == null || Number.isNaN(Number(value))) {
        return "N/A";
    }

    return Number(value).toFixed(digits);
}


function calculateMean(values) {
    const validValues = values.filter(
        value => Number.isFinite(value)
    );

    if (validValues.length === 0) {
        return null;
    }

    return validValues.reduce(
        (sum, value) => sum + value,
        0
    ) / validValues.length;
}

function calculatePopulationStandardDeviation(values) {
    const validValues = values.filter(
        value => Number.isFinite(value)
    );

    if (validValues.length === 0) {
        return null;
    }

    const mean = calculateMean(validValues);

    const variance =
        validValues.reduce((sum, value) => {
            return sum + Math.pow(value - mean, 2);
        }, 0) / validValues.length;

    return Math.sqrt(variance);
}

function calculateCoefficientOfVariation(values) {
    const mean = calculateMean(values);

    if (mean == null || mean === 0) {
        return null;
    }

    const standardDeviation =
        calculatePopulationStandardDeviation(values);

    if (standardDeviation == null) {
        return null;
    }

    return standardDeviation / mean * 100;
}

function calculateWeightedMean(items, valueKey, weightKey) {
    let weightedTotal = 0;
    let totalWeight = 0;

    for (const item of items) {
        const value = item[valueKey];
        const weight = item[weightKey];

        if (
            !Number.isFinite(value) ||
            !Number.isFinite(weight) ||
            weight <= 0
        ) {
            continue;
        }

        weightedTotal += value * weight;
        totalWeight += weight;
    }

    if (totalWeight === 0) {
        return null;
    }

    return weightedTotal / totalWeight;
}

function splitLapsByTime(laps) {
    const validLaps = laps.filter(lap =>
        Number.isFinite(lap.durationSeconds) &&
        lap.durationSeconds > 0
    );

    const totalDuration = validLaps.reduce(
        (sum, lap) => sum + lap.durationSeconds,
        0
    );

    if (totalDuration <= 0) {
        return {
            firstHalf: [],
            secondHalf: []
        };
    }

    const halfDuration = totalDuration / 2;

    const firstHalf = [];
    const secondHalf = [];

    let elapsed = 0;

    for (const lap of validLaps) {
        const lapStart = elapsed;
        const lapEnd = elapsed + lap.durationSeconds;

        const firstHalfDuration = Math.max(
            0,
            Math.min(lapEnd, halfDuration) - lapStart
        );

        const secondHalfDuration = Math.max(
            0,
            lapEnd - Math.max(lapStart, halfDuration)
        );

        if (firstHalfDuration > 0) {
            firstHalf.push({
                ...lap,
                segmentDurationSeconds: firstHalfDuration
            });
        }

        if (secondHalfDuration > 0) {
            secondHalf.push({
                ...lap,
                segmentDurationSeconds: secondHalfDuration
            });
        }

        elapsed = lapEnd;
    }

    return {
        firstHalf,
        secondHalf
    };
}

function calculateHeartRateDrift(laps) {
    const { firstHalf, secondHalf } =
        splitLapsByTime(laps);

    const firstHalfPower = calculateWeightedMean(
        firstHalf,
        "averagePowerWatts",
        "segmentDurationSeconds"
    );

    const firstHalfHeartRate = calculateWeightedMean(
        firstHalf,
        "averageHeartRate",
        "segmentDurationSeconds"
    );

    const secondHalfPower = calculateWeightedMean(
        secondHalf,
        "averagePowerWatts",
        "segmentDurationSeconds"
    );

    const secondHalfHeartRate = calculateWeightedMean(
        secondHalf,
        "averageHeartRate",
        "segmentDurationSeconds"
    );

    if (
        firstHalfPower == null ||
        firstHalfHeartRate == null ||
        secondHalfPower == null ||
        secondHalfHeartRate == null ||
        firstHalfHeartRate === 0 ||
        secondHalfHeartRate === 0
    ) {
        return {
            heartRateDriftPercent: null,
            firstHalfEfficiency: null,
            secondHalfEfficiency: null
        };
    }

    const firstHalfEfficiency =
        firstHalfPower / firstHalfHeartRate;

    const secondHalfEfficiency =
        secondHalfPower / secondHalfHeartRate;

    const heartRateDriftPercent =
        (
            firstHalfEfficiency -
            secondHalfEfficiency
        ) /
        firstHalfEfficiency *
        100;

    return {
        heartRateDriftPercent,
        firstHalfEfficiency,
        secondHalfEfficiency
    };
}


function getDateFromLocalDateTime(dateTimeText) {
    if (
        typeof dateTimeText !== "string" ||
        dateTimeText.length < 10
    ) {
        return null;
    }

    return dateTimeText.substring(0, 10);
}

function secondsToMinutes(seconds) {
    return Number.isFinite(seconds)
        ? Math.round(seconds / 60)
        : null;
}

function secondsToHours(seconds) {
    return Number.isFinite(seconds)
        ? seconds / 3600
        : null;
}

function fahrenheitToCelsius(value) {
  if (value == null) {
    return null;
  }

  return (value - 32) * 5 / 9;
}

function mphToKmh(value) {
  if (value == null) {
    return null;
  }

  return value * 1.60934;
}

function roundNumber(value, digits = 1) {
  if (
    value == null ||
    Number.isNaN(Number(value))
  ) {
    return null;
  }

  return Number(Number(value).toFixed(digits));
}