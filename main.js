async function generateRun2AIReport(
  activityId,
  subjective = {
    rpe: null,
    feeling: "",
    skipped: true
  }
) {
  console.log("[Run2AI] 開始整理報告");

  const csrfToken = getCsrfToken();

  const [
    rawActivity,
    rawLaps,
    rawWeather
  ] = await Promise.all([
    getActivity(activityId, csrfToken),
    getLaps(activityId, csrfToken),
    getWeather(activityId, csrfToken)
  ]);

  const activity = parseActivity(
    rawActivity,
    activityId
  );

  const laps = parseLaps(rawLaps);
  const weather = parseWeather(rawWeather);

  const computedMetrics =
    calculateComputedMetrics(activity, laps);

  const recoveryDate =
    getDateFromLocalDateTime(
      activity.startTimeLocal
    );

  let recovery = null;

  if (recoveryDate) {
    const rawRecovery = await getRecovery(
      recoveryDate,
      csrfToken
    );

    recovery = parseRecovery(rawRecovery);
  }

  const markdown = buildMarkdown(
    activity,
    laps,
    weather,
    computedMetrics,
    recovery,
    subjective
  );

  return {
    activity,
    laps,
    weather,
    computedMetrics,
    recovery,
    subjective,
    markdown
  };
}