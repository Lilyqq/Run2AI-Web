// =====================================
// Run2AI Web
// Phase 1: Activity + Lap API
// =====================================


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


// =====================================
// Page Data
// =====================================

function getActivityId() {
    const match = window.location.href.match(/\/activity\/(\d+)/);

    if (!match) {
        throw new Error("目前頁面不是 Garmin 活動詳細頁");
    }

    return match[1];
}


function getCsrfToken() {
    const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute("content");

    if (!token) {
        throw new Error("找不到 Garmin CSRF token");
    }

    return token;
}


// =====================================
// Garmin API
// =====================================

async function fetchGarminJson(url, csrfToken) {
    const response = await fetch(url, {
        method: "GET",
        credentials: "include",
        headers: {
            "connect-csrf-token": csrfToken
        }
    });

    if (!response.ok) {
        throw new Error(
            `Garmin API 請求失敗：HTTP ${response.status}`
        );
    }

    return response.json();
}


async function getActivity(activityId, csrfToken) {
    const url =
        `https://connect.garmin.com/gc-api/activity-service/activity/${activityId}`;

    return fetchGarminJson(url, csrfToken);
}


async function getLaps(activityId, csrfToken) {
    const url =
        `https://connect.garmin.com/gc-api/activity-service/activity/${activityId}/splits`;

    const data = await fetchGarminJson(url, csrfToken);

    return data.lapDTOs ?? [];
}


// =====================================
// Parser
// =====================================

function parseActivity(rawData, activityId) {
    const summary = rawData.summaryDTO ?? {};

    return {
        id: activityId,

        name:
            rawData.activityName ??
            "未命名活動",

        type:
            rawData.activityTypeDTO?.typeKey ??
            rawData.activityTypeDTO?.typeId ??
            "unknown",

        startTimeLocal:
            summary.startTimeLocal ??
            null,

        distanceMeters:
            summary.distance ??
            null,

        durationSeconds:
            summary.duration ??
            null,

        movingDurationSeconds:
            summary.movingDuration ??
            null,

        averageSpeedMetersPerSecond:
            summary.averageSpeed ??
            null,

        averageHeartRate:
            summary.averageHR ??
            null,

        maximumHeartRate:
            summary.maxHR ??
            null,

        calories:
            summary.calories ??
            null,

        elevationGainMeters:
            summary.elevationGain ??
            null,

        elevationLossMeters:
            summary.elevationLoss ??
            null,

        averagePowerWatts:
            summary.averagePower ??
            null,

        maximumPowerWatts:
            summary.maxPower ??
            null
    };
}


function parseLaps(rawLaps) {
    return rawLaps.map((lap, index) => ({
        lapNumber:
            lap.lapIndex ??
            lap.lapNumber ??
            index + 1,

        distanceMeters:
            lap.distance ??
            null,

        durationSeconds:
            lap.duration ??
            lap.elapsedDuration ??
            null,

        cumulativeDurationSeconds:
            lap.cumulativeDuration ??
            null,

        averageSpeedMetersPerSecond:
            lap.averageSpeed ??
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
            null
    }));
}


// =====================================
// Markdown
// =====================================

function buildActivityMarkdown(activity) {
    const distanceKm =
        activity.distanceMeters != null
            ? activity.distanceMeters / 1000
            : null;

    return `# GARMIN_ACTIVITY_INFO

活動ID：${activity.id}
活動名稱：${activity.name}
活動類型：${activity.type}
開始時間：${activity.startTimeLocal ?? "N/A"}

## 活動摘要

距離(km)：${formatNumber(distanceKm, 2)}
總時間：${formatDuration(activity.durationSeconds)}
移動時間：${formatDuration(activity.movingDurationSeconds)}
平均配速(min/km)：${formatPace(
        activity.averageSpeedMetersPerSecond
    )}

平均心率(bpm)：${formatNumber(activity.averageHeartRate)}
最大心率(bpm)：${formatNumber(activity.maximumHeartRate)}

總爬升(m)：${formatNumber(activity.elevationGainMeters)}
總下降(m)：${formatNumber(activity.elevationLossMeters)}

平均功率(W)：${formatNumber(activity.averagePowerWatts)}
最大功率(W)：${formatNumber(activity.maximumPowerWatts)}

卡路里(kcal)：${formatNumber(activity.calories)}
`;
}


function buildLapMarkdown(laps) {
    if (laps.length === 0) {
        return `## 計圈資料

無計圈資料
`;
    }

    const header =
        "| 計圈 | 時間 | 距離(km) | 平均配速 | 平均心率 | 最大心率 | 平均功率 | 最大功率 |\n" +
        "|---:|---:|---:|---:|---:|---:|---:|---:|";

    const rows = laps.map(lap => {
        const distanceKm =
            lap.distanceMeters != null
                ? lap.distanceMeters / 1000
                : null;

        return [
            lap.lapNumber,
            formatDuration(lap.durationSeconds),
            formatNumber(distanceKm, 2),
            formatPace(lap.averageSpeedMetersPerSecond),
            formatNumber(lap.averageHeartRate),
            formatNumber(lap.maximumHeartRate),
            formatNumber(lap.averagePowerWatts),
            formatNumber(lap.maximumPowerWatts)
        ].join(" | ");
    });

    const markdownRows = rows.map(row => `| ${row} |`);

    return `## 計圈資料

${header}
${markdownRows.join("\n")}
`;
}


function buildMarkdown(activity, laps) {
    return [
        buildActivityMarkdown(activity),
        buildLapMarkdown(laps)
    ].join("\n");
}


// =====================================
// Main
// =====================================

async function main() {
    console.log("Run2AI Start");

    try {
        const activityId = getActivityId();
        const csrfToken = getCsrfToken();

        console.log("Activity ID：", activityId);

        const [rawActivity, rawLaps] = await Promise.all([
            getActivity(activityId, csrfToken),
            getLaps(activityId, csrfToken)
        ]);

        const activity = parseActivity(
            rawActivity,
            activityId
        );

        const laps = parseLaps(rawLaps);

        console.log("整理後活動資料：", activity);
        console.table(laps);

        const markdown = buildMarkdown(
            activity,
            laps
        );

        console.log(markdown);

        return {
            activity,
            laps,
            markdown
        };

    } catch (error) {
        console.error("Run2AI 執行失敗：", error);
        return null;
    }
}


main();