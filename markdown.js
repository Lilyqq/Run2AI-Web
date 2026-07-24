// =====================================
// Markdown
// =====================================

function buildActivityMarkdown(activity) {
    return `# GARMIN_ACTIVITY_INFO

活動ID：${activity.id}
活動名稱：${activity.name ?? "N/A"}
活動日期時間：${activity.startTimeLocal ?? "N/A"}
`;
}

function buildSubjectiveMarkdown(subjective) {
    if (!subjective) {
        return "";
    }

    return `# USER_SUBJECTIVE

## 主觀感受

RPE：${subjective.rpe ?? "未填寫"}

體感描述：${subjective.feeling || "未填寫"}`;
}

function buildWeatherMarkdown(weather) {
    if (!weather) {
        return "";
    }

    return `## 天氣
溫度：${formatNumber(weather.temperatureC, 1)} °C
體感溫度：${formatNumber(weather.apparentTemperatureC, 1)} °C
露點：${formatNumber(weather.dewPointC, 1)} °C
濕度：${formatNumber(weather.relativeHumidity)} %
`;
}


function buildMetricsMarkdown(activity) {
    const distanceKm =
        activity.distanceMeters != null
            ? activity.distanceMeters / 1000
            : null;

    const strideLengthCm =
        activity.averageStrideLengthCm ?? null;

    const lines = [
        "# GARMIN_METRICS",
        "",
        "## 基本摘要",
        "",
        `距離：${formatNumber(distanceKm, 2)} km`,
        `訓練時間：${formatDuration(activity.durationSeconds)}`,
        `平均配速：${formatPace(
            activity.averageSpeedMetersPerSecond
        )}/km`,
        `最佳配速：${formatPace(
            activity.maximumSpeedMetersPerSecond
        )}/km`,
        "",
        `總爬升：${formatNumber(
            activity.elevationGainMeters
        )} m`,
        `總下降：${formatNumber(
            activity.elevationLossMeters
        )} m`,
        "",
        "## 心率",
        "",
        `平均心率：${formatNumber(
            activity.averageHeartRate
        )} bpm`,
        `最大心率：${formatNumber(
            activity.maximumHeartRate
        )} bpm`,
        "",
        "## 功率",
        "",
        `平均功率：${formatNumber(
            activity.averagePowerWatts
        )} W`,

        `最大功率：${formatNumber(
            activity.maximumPowerWatts
        )} W`,

        `標準化功率：${formatNumber(
            activity.normalizedPowerWatts
        )} W`
    ];

    const runningDynamics = [];

    if (activity.averageCadence != null) {
        runningDynamics.push(
            `平均步頻：${formatNumber(
                activity.averageCadence,
                1
            )} spm`
        );
    }

    if (activity.maximumCadence != null) {
        runningDynamics.push(
            `最大步頻：${formatNumber(
                activity.maximumCadence
            )} spm`
        );
    }

    if (activity.averageStrideLengthCm != null) {
        runningDynamics.push(
            `平均步幅：${formatNumber(
                activity.averageStrideLengthCm,
                1
            )} cm`
        );
    }

    if (activity.averageGroundContactTimeMs != null) {
        runningDynamics.push(
            `平均觸地時間：${formatNumber(
                activity.averageGroundContactTimeMs,
                1
            )} ms`
        );
    }

    if (activity.averageVerticalOscillationCm != null) {
        runningDynamics.push(
            `平均垂直振幅：${formatNumber(
                activity.averageVerticalOscillationCm,
                1
            )} cm`
        );
    }

    if (activity.averageVerticalRatio != null) {
        runningDynamics.push(
            `平均垂直比：${formatNumber(
                activity.averageVerticalRatio,
                1
            )} %`
        );
    }

    if (runningDynamics.length > 0) {
        lines.push(
            "",
            "## 跑步動態",
            "",
            ...runningDynamics
        );
    }

    const trainingEffect = [];

    if (activity.aerobicTrainingEffect != null) {
        trainingEffect.push(
            `有氧訓練效果：${formatNumber(
                activity.aerobicTrainingEffect,
                1
            )}`
        );
    }

    if (activity.anaerobicTrainingEffect != null) {
        trainingEffect.push(
            `無氧訓練效果：${formatNumber(
                activity.anaerobicTrainingEffect,
                1
            )}`
        );
    }

    if (activity.trainingEffectLabel != null) {
        trainingEffect.push(
            `訓練效果類型：${activity.trainingEffectLabel}`
        );
    }

    if (activity.trainingLoad != null) {
        trainingEffect.push(
            `訓練負荷：${formatNumber(
                activity.trainingLoad,
                1
            )}`
        );
    }

    if (trainingEffect.length > 0) {
        lines.push(
            "",
            "## 訓練效果",
            "",
            ...trainingEffect
        );
    }

    const stamina = [];

    if (activity.beginPotentialStamina != null) {
        stamina.push(
            `起始體力：${formatNumber(
                activity.beginPotentialStamina
            )} %`
        );
    }

    if (activity.endPotentialStamina != null) {
        stamina.push(
            `結束體力：${formatNumber(
                activity.endPotentialStamina
            )} %`
        );
    }

    if (activity.minimumAvailableStamina != null) {
        stamina.push(
            `最低體力：${formatNumber(
                activity.minimumAvailableStamina
            )} %`
        );
    }

    if (activity.bodyBatteryChange != null) {
        stamina.push(
            `Body Battery變化：${formatNumber(
                activity.bodyBatteryChange
            )}`
        );
    }

    if (activity.estimatedSweatLossMl != null) {
        stamina.push(
            `估計流汗量：${formatNumber(
                activity.estimatedSweatLossMl
            )} ml`
        );
    }
    
    if (stamina.length > 0) {
        lines.push(
            "",
            "## 體力與恢復",
            "",
            ...stamina
        );
    }

    return lines.join("\n");
}


function buildComputedMetricsMarkdown(computedMetrics) {
    if (!computedMetrics) {
        return "";
    }

    const lines = [
        "# GARMIN_COMPUTED_METRICS",
        "",
        `EF：${formatNumber(
            computedMetrics.efficiencyFactor,
            3
        )}`,
        "",
        `HR Drift：${formatNumber(
            computedMetrics.heartRateDriftPercent,
            2
        )} %`,
        "",
        `Power CV：${formatNumber(
            computedMetrics.powerCvPercent,
            2
        )} %`,
        "",
        `Pace CV：${formatNumber(
            computedMetrics.paceCvPercent,
            2
        )} %`
    ];

    return lines.join("\n");
}


function buildLapMarkdown(laps) {
    if (laps.length === 0) {
        return `# GARMIN_RAW_DATA

## 計圈資料

無計圈資料
`;
    }

    const lines = [
        "# GARMIN_RAW_DATA",
        "",
        "## 計圈資料",
        "",
        "| 計圈 | 時間 | 累計時間 | 距離(km) | 平均配速分/公里 | 平均坡度校正配速分/公里 | 平均心率bpm | 最大HR | 總爬升 | 總下降 | 平均功率 | 最大功率 | NP | 平均步頻 | 最大步頻 | 步幅(cm) | GCT(ms) | VO(cm) | VR(%) |",
        "|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|"
    ];

    laps.forEach((lap, index) => {
        const distanceKm =
            Number.isFinite(lap.distanceMeters)
                ? lap.distanceMeters / 1000
                : null;

        const averagePace =
            Number.isFinite(lap.averageSpeedMetersPerSecond) &&
            lap.averageSpeedMetersPerSecond > 0
                ? formatPace(lap.averageSpeedMetersPerSecond)
                : "N/A";

        const gap =
            Number.isFinite(
                lap.averageGradeAdjustedSpeedMetersPerSecond
            ) &&
            lap.averageGradeAdjustedSpeedMetersPerSecond > 0
                ? formatPace(
                    lap.averageGradeAdjustedSpeedMetersPerSecond
                )
                : "N/A";

        lines.push(
            `| ${lap.lapNumber ?? index + 1} | ` +
            `${formatDuration(lap.durationSeconds)} | ` +
            `${formatDuration(lap.cumulativeDurationSeconds)} | ` +
            `${formatNumber(distanceKm, 2)} | ` +
            `${averagePace} | ` +
            `${gap} | ` +
            `${formatNumber(lap.averageHeartRate)} | ` +
            `${formatNumber(lap.maximumHeartRate)} | ` +
            `${formatNumber(lap.elevationGainMeters)} | ` +
            `${formatNumber(lap.elevationLossMeters)} | ` +
            `${formatNumber(lap.averagePowerWatts)} | ` +
            `${formatNumber(lap.maximumPowerWatts)} | ` +
            `${formatNumber(lap.normalizedPowerWatts)} | ` +
            `${formatNumber(lap.averageCadence, 1)} | ` +
            `${formatNumber(lap.maximumCadence)} | ` +
            `${formatNumber(lap.averageStrideLengthCm, 1)} | ` +
            `${formatNumber(lap.averageGroundContactTimeMs, 1)} | ` +
            `${formatNumber(lap.averageVerticalOscillationCm, 1)} | ` +
            `${formatNumber(lap.averageVerticalRatio, 1)} |`
        );
    });

    return lines.join("\n");
}

function buildRecoveryMarkdown(recovery) {
    if (!recovery) {
        return `# GARMIN_RECOVERY

無恢復資料`;
    }

    const lines = [
        "# GARMIN_RECOVERY",
        ""
    ];

    lines.push("## 睡眠", "");

    if (!recovery.hasSleepData) {
        lines.push("無睡眠資料");
    }
    else {
        const sleepHours =
            secondsToHours(recovery.sleepSeconds);

        const deepSleepMinutes =
            secondsToMinutes(recovery.deepSleepSeconds);

        const remSleepMinutes =
            secondsToMinutes(recovery.remSleepSeconds);

        const lightSleepMinutes =
            secondsToMinutes(recovery.lightSleepSeconds);

        const awakeSleepMinutes =
            secondsToMinutes(recovery.awakeSleepSeconds);

        lines.push(
            `睡眠時數：${formatNumber(sleepHours, 1)} hr`,
            `睡眠分數：${formatNumber(recovery.sleepScore)}`,
            `睡眠評級：${recovery.sleepQualifier ?? "N/A"}`,
            "",
            `深層睡眠：${formatNumber(deepSleepMinutes)} min`,
            `REM睡眠：${formatNumber(remSleepMinutes)} min`,
            `淺層睡眠：${formatNumber(lightSleepMinutes)} min`,
            `清醒時間：${formatNumber(awakeSleepMinutes)} min`
        );

        if (recovery.averageSleepHeartRate != null) {
            lines.push(
                `平均睡眠心率：${formatNumber(
                    recovery.averageSleepHeartRate
                )} bpm`
            );
        }

        lines.push(
            `平均睡眠壓力：${formatNumber(
                recovery.averageSleepStress
            )}`
        );
    }

    lines.push("", "## HRV", "");

    if (!recovery.hasHrvData) {
        lines.push("無HRV資料");
    }
    else {
        lines.push(
            `昨晚平均HRV：${formatNumber(
                recovery.lastNightAverageHrv
            )} ms`,

            `7日平均HRV：${formatNumber(
                recovery.weeklyAverageHrv
            )} ms`,

            "",

            `HRV狀態：${recovery.hrvStatus ?? "N/A"}`,

            "",

            `HRV平衡區間：${formatNumber(
                recovery.balancedLow
            )} ms - ${formatNumber(
                recovery.balancedUpper
            )} ms`,

            `低於基準上限：${formatNumber(
                recovery.lowUpper
            )} ms`
        );
    }

    lines.push("", "## 恢復摘要", "");

    if (!recovery.hasSleepData && !recovery.hasHrvData) {
        lines.push("本日無睡眠與HRV資料");
    }
    else {
        if (recovery.hasSleepData) {
            const sleepHours =
                secondsToHours(recovery.sleepSeconds);

            lines.push(
                `睡眠：${formatNumber(
                    sleepHours,
                    1
                )} hr（${formatNumber(
                    recovery.sleepScore
                )}分）`
            );
        }
        else {
            lines.push("睡眠：無資料");
        }

        if (recovery.hasHrvData) {
            lines.push(
                `HRV：${formatNumber(
                    recovery.lastNightAverageHrv
                )} ms（7日平均${formatNumber(
                    recovery.weeklyAverageHrv
                )} ms）`,

                `狀態：${recovery.hrvStatus ?? "N/A"}`
            );
        }
        else {
            lines.push("HRV：無資料");
        }
    }

    return lines.join("\n");
}


function buildMarkdown(
    activity,
    laps,
    weather,
    computedMetrics,
    recovery,
    subjective
) {
    return [
        buildActivityMarkdown(activity),
        buildSubjectiveMarkdown(subjective),
        buildWeatherMarkdown(weather),
        "---",
        buildMetricsMarkdown(activity),
        "---",
        buildComputedMetricsMarkdown(
            computedMetrics
        ),
        "---",
        buildLapMarkdown(laps),
        "---",
        buildRecoveryMarkdown(recovery)
    ]
        .filter(Boolean)
        .join("\n\n");
}