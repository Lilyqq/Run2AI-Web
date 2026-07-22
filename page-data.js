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
