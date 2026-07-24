// =====================================
// Parser
// =====================================

function parseActivity(rawActivity, activityId) {
    const summary = rawActivity.summaryDTO ?? {};

    return {
        id: activityId,

        name:
            rawActivity.activityName ??
            rawActivity.activity?.activityName ??
            null,

        type:
            rawActivity.activityType?.typeKey ??
            rawActivity.activityTypeDTO?.typeKey ??
            null,

        startTimeLocal:
            summary.startTimeLocal ??
            rawActivity.startTimeLocal ??
            null,

        // 基本摘要
        distanceMeters: summary.distance ?? null,
        durationSeconds: summary.duration ?? null,
        movingDurationSeconds: summary.movingDuration ?? null,

        averageSpeedMetersPerSecond:
            summary.averageSpeed ?? null,

        maximumSpeedMetersPerSecond:
            summary.maxSpeed ?? null,

        averageGradeAdjustedSpeedMetersPerSecond:
            summary.avgGradeAdjustedSpeed ?? null,

        elevationGainMeters:
            summary.elevationGain ?? null,

        elevationLossMeters:
            summary.elevationLoss ?? null,

        calories:
            summary.calories ?? null,

        estimatedSweatLossMl:
            summary.waterEstimated ?? null,

        // 心率
        averageHeartRate:
            summary.averageHR ?? null,

        maximumHeartRate:
            summary.maxHR ?? null,

        minimumHeartRate:
            summary.minHR ?? null,

        // 功率
        averagePowerWatts:
            summary.averagePower ?? null,

        maximumPowerWatts:
            summary.maxPower ?? null,

        minimumPowerWatts:
            summary.minPower ?? null,

        normalizedPowerWatts:
            summary.normalizedPower ?? null,

        totalWorkKilojoules:
            summary.totalWork ?? null,

        // 跑步動態
        averageCadence:
            summary.averageRunCadence ?? null,

        maximumCadence:
            summary.maxRunCadence ?? null,

        averageStrideLengthCm:
            summary.strideLength ?? null,

        averageGroundContactTimeMs:
            summary.groundContactTime ?? null,

        averageVerticalOscillationCm:
            summary.verticalOscillation ?? null,

        averageVerticalRatio:
            summary.verticalRatio ?? null,

        steps:
            summary.steps ?? null,

        // 訓練效果
        aerobicTrainingEffect:
            summary.trainingEffect ?? null,

        anaerobicTrainingEffect:
            summary.anaerobicTrainingEffect ?? null,

        trainingEffectLabel:
            summary.trainingEffectLabel ?? null,

        aerobicTrainingEffectMessage:
            summary.aerobicTrainingEffectMessage ?? null,

        anaerobicTrainingEffectMessage:
            summary.anaerobicTrainingEffectMessage ?? null,

        trainingLoad:
            summary.activityTrainingLoad ?? null,

        // 體力與恢復
        beginPotentialStamina:
            summary.beginPotentialStamina ?? null,

        endPotentialStamina:
            summary.endPotentialStamina ?? null,

        minimumAvailableStamina:
            summary.minAvailableStamina ?? null,

        bodyBatteryChange:
            summary.differenceBodyBattery ?? null,

        // Garmin 主觀輸入
        directWorkoutFeel:
            summary.directWorkoutFeel ?? null,

        directWorkoutRpe:
            summary.directWorkoutRpe ?? null
    };
}


function parseLaps(rawLaps) {

    let cumulativeDuration = 0;

    return rawLaps.map((lap, index) => {

        const lapDuration =
            lap.elapsedDuration ??
            lap.duration ??
            null;

        if (Number.isFinite(lapDuration)) {
            cumulativeDuration += lapDuration;
        }

        return {
        lapNumber:
            lap.lapIndex ??
            lap.lapNumber ??
            index + 1,

        distanceMeters:
            lap.distance ??
            null,

        durationSeconds: lapDuration,

        movingDurationSeconds:
            lap.movingDuration ??
            null,

        averageMovingSpeedMetersPerSecond:
            lap.averageMovingSpeed ??
            null,

        cumulativeDurationSeconds:
            Number.isFinite(lapDuration)
                ? cumulativeDuration
                : null,

        averageSpeedMetersPerSecond:
            lap.averageSpeed ??
            lap.summaryDTO?.averageSpeed ??
            null,

        averageHeartRate:
            lap.averageHR ??
            null,

        maximumHeartRate:
            lap.maxHR ??
            null,

        elevationGainMeters:
            lap.elevationGain ??
            null,

        elevationLossMeters:
            lap.elevationLoss ??
            null,

        averagePowerWatts:
            lap.averagePower ??
            null,

        maximumPowerWatts:
            lap.maxPower ??
            null,

        normalizedPowerWatts:
            lap.normalizedPower ??
            null,

        averageCadence:
            lap.averageRunCadence ??
            null,

        maximumCadence:
            lap.maxRunCadence ??
            null,

        averageStrideLengthCm:
            lap.strideLength ??
            null,

        averageGroundContactTimeMs:
            lap.groundContactTime ??
            null,

        averageVerticalOscillationCm:
            lap.verticalOscillation ??
            null,

        averageVerticalRatio:
            lap.verticalRatio ??
            null,

        averageGradeAdjustedSpeedMetersPerSecond:
            lap.avgGradeAdjustedSpeed ??
            null

        };
    });
}


function parseWeather(rawWeather) {
    if (!rawWeather) {
        return null;
    }

    return {
        issueDate: rawWeather.issueDate ?? null,

        temperatureC: roundNumber(
            fahrenheitToCelsius(rawWeather.temp)
        ),

        apparentTemperatureC: roundNumber(
            fahrenheitToCelsius(rawWeather.apparentTemp)
        ),

        dewPointC: roundNumber(
            fahrenheitToCelsius(rawWeather.dewPoint)
        ),

        relativeHumidity:
            rawWeather.relativeHumidity ?? null,

        windDirectionDegrees:
            rawWeather.windDirection ?? null,

        windDirectionCompass:
            rawWeather.windDirectionCompassPoint
                ? rawWeather.windDirectionCompassPoint.toUpperCase()
                : null,

        windSpeedKmh: roundNumber(
            mphToKmh(rawWeather.windSpeed)
        ),

        windGustKmh: roundNumber(
            mphToKmh(rawWeather.windGust)
        ),

        latitude: rawWeather.latitude ?? null,
        longitude: rawWeather.longitude ?? null,

        stationName:
            rawWeather.weatherStationDTO?.name ?? null,

        weatherDescription:
            rawWeather.weatherTypeDTO?.desc ?? null
    };
}

/* =========================
   Computed Metrics
========================= */

function calculateComputedMetrics(activity, laps) {
    const efficiencyPower =
        activity.normalizedPowerWatts ??
        activity.averagePowerWatts ??
        null;

    const efficiencyFactor =
        Number.isFinite(efficiencyPower) &&
        Number.isFinite(activity.averageHeartRate) &&
        activity.averageHeartRate > 0
            ? efficiencyPower /
              activity.averageHeartRate
            : null;

    // 排除太短的最後殘圈，避免嚴重影響 CV
    const validFullLaps = laps.filter(lap =>
        Number.isFinite(lap.distanceMeters) &&
        lap.distanceMeters >= 500
    );

    const powerValues = validFullLaps
        .map(lap => lap.averagePowerWatts)
        .filter(Number.isFinite);

    const speedValues = validFullLaps
        .map(lap => lap.averageSpeedMetersPerSecond)
        .filter(Number.isFinite);

    const powerCvPercent =
        calculateCoefficientOfVariation(powerValues);

    const paceCvPercent =
        calculateCoefficientOfVariation(speedValues);

    const {
        heartRateDriftPercent,
        firstHalfEfficiency,
        secondHalfEfficiency
    } = calculateHeartRateDrift(laps);

    return {
        efficiencyFactor,
        heartRateDriftPercent,
        powerCvPercent,
        paceCvPercent,

        firstHalfEfficiency,
        secondHalfEfficiency,

        includedLapCount: validFullLaps.length,
        excludedLapCount:
            laps.length - validFullLaps.length
    };
}


function parseRecovery(rawRecovery) {
    const rawSleep = rawRecovery?.sleep;
    const rawHrv = rawRecovery?.hrv;

    const sleep =
        rawSleep?.dailySleepDTO ??
        rawSleep ??
        {};

    const hrv =
        rawHrv?.hrvSummary ??
        rawHrv ??
        {};

    const overallSleepScore =
        sleep.sleepScores?.overall ?? {};

    const baseline =
        hrv.baseline ?? {};

    return {
        date: rawRecovery?.date ?? null,

        hasSleepData:
            rawSleep != null &&
            sleep.sleepTimeSeconds != null,

        hasHrvData:
            rawHrv != null &&
            (
                hrv.lastNightAvg != null ||
                hrv.weeklyAvg != null ||
                hrv.status != null
            ),

        sleepSeconds:
            sleep.sleepTimeSeconds ?? null,

        sleepScore:
            overallSleepScore.value ?? null,

        sleepQualifier:
            overallSleepScore.qualifierKey ?? null,

        deepSleepSeconds:
            sleep.deepSleepSeconds ?? null,

        remSleepSeconds:
            sleep.remSleepSeconds ?? null,

        lightSleepSeconds:
            sleep.lightSleepSeconds ?? null,

        awakeSleepSeconds:
            sleep.awakeSleepSeconds ?? null,

        averageSleepHeartRate:
            sleep.avgSleepHeartRate ?? null,

        averageSleepStress:
            sleep.avgSleepStress ?? null,

        lastNightAverageHrv:
            hrv.lastNightAvg ?? null,

        weeklyAverageHrv:
            hrv.weeklyAvg ?? null,

        hrvStatus:
            hrv.status ?? null,

        balancedLow:
            baseline.balancedLow ?? null,

        balancedUpper:
            baseline.balancedUpper ?? null,

        lowUpper:
            baseline.lowUpper ?? null,

        errors:
            rawRecovery?.errors ?? {}
    };
}