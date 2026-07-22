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


async function getWeather(activityId, csrfToken) {
    const endpoint =
        `/gc-api/activity-service/activity/${activityId}/weather?_=${Date.now()}`;

    const response = await fetch(endpoint, {
        method: "GET",
        credentials: "same-origin",
        headers: {
            Accept: "application/json, text/javascript, */*; q=0.01",
            "connect-csrf-token": csrfToken
        }
    });

    const rawText = await response.text();

    if (!response.ok) {
        throw new Error(
            `Weather API failed: HTTP ${response.status}`
        );
    }

    return rawText ? JSON.parse(rawText) : null;
}


async function getSleep(date, csrfToken) {
    const url =
        "/gc-api/sleep-service/sleep/dailySleepData" +
        `?date=${encodeURIComponent(date)}` +
        "&nonSleepBufferMinutes=60";

    const response = await fetch(url, {
        credentials: "include",
        headers: {
            "connect-csrf-token": csrfToken
        }
    });

    if (!response.ok) {
        throw new Error(
            `Sleep API HTTP Error: ${response.status}`
        );
    }

    return response.json();
}

async function getHrv(date, csrfToken) {
    const url =
        "/gc-api/hrv-service/hrv/" +
        encodeURIComponent(date);

    const response = await fetch(url, {
        credentials: "include",
        headers: {
            "connect-csrf-token": csrfToken
        }
    });

    if (!response.ok) {
        throw new Error(
            `HRV API HTTP Error: ${response.status}`
        );
    }

    return response.json();
}

async function getRecovery(date, csrfToken) {
    const results = await Promise.allSettled([
        getSleep(date, csrfToken),
        getHrv(date, csrfToken)
    ]);

    const sleepResult = results[0];
    const hrvResult = results[1];

    return {
        date,

        sleep:
            sleepResult.status === "fulfilled"
                ? sleepResult.value
                : null,

        hrv:
            hrvResult.status === "fulfilled"
                ? hrvResult.value
                : null,

        errors: {
            sleep:
                sleepResult.status === "rejected"
                    ? sleepResult.reason?.message ?? "Sleep API Error"
                    : null,

            hrv:
                hrvResult.status === "rejected"
                    ? hrvResult.reason?.message ?? "HRV API Error"
                    : null
        }
    };
}