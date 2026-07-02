import { buildWeatherTags } from "./rules";
import type { DailyRecord, TrendSummary } from "./types";

function topCounts(values: string[], limit = 5) {
  const counts = new Map<string, number>();
  values.filter(Boolean).forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, count]) => `${label}（${count}次）`);
}

export function summarizeTrends(records: DailyRecord[]): TrendSummary {
  const seven = records.slice(0, 7);
  const weather = seven.flatMap((record) => buildWeatherTags(record.generatedTendencies, record.questionnaire));
  const symptoms = seven.flatMap((record) => {
    const q = record.questionnaire;
    return [
      q.sleep.hardToSleep ? "入睡困难" : "",
      q.sleep.earlyWake ? "凌晨醒" : "",
      q.phlegmBreath.throatPhlegm ? "喉咙痰感" : "",
      q.energy.heaviness ? "身体沉重" : "",
      q.energy.tension ? "身体紧绷" : "",
      q.digestion.bloatingReflux ? "腹胀反酸" : "",
      q.coldHeat.coldHandsFeet === "经常" ? "手脚凉" : "",
      q.cycle.cramps === "明显" || q.cycle.cramps === "严重" ? "痛经明显" : "",
    ];
  });
  const after = seven.flatMap((record) => [
    record.afterEffects.dryMouth ? "艾灸后口干" : "",
    record.afterEffects.irritable ? "艾灸后烦躁" : "",
    record.afterEffects.worseSleep ? "艾灸后睡眠变浅" : "",
    record.afterEffects.acne ? "艾灸后长痘" : "",
    record.afterEffects.sweating ? "艾灸后出汗" : "",
  ]);
  const sleepBad = seven.filter((record) => record.questionnaire.sleep.hardToSleep || record.questionnaire.sleep.earlyWake || record.afterEffects.worseSleep).length;
  const phlegmBetter = seven.filter((record) => record.afterEffects.phlegmChange === "减轻").length;
  const phlegmWorse = seven.filter((record) => record.afterEffects.phlegmChange === "加重").length;
  const consultSignals = seven.flatMap((record) => record.riskFlags.reasons);

  return {
    commonWeather: topCounts(weather, 3),
    commonSymptoms: topCounts(symptoms, 6),
    commonAfterEffects: topCounts(after, 5),
    sleepTrend: sleepBad >= 3 ? "近 7 条记录里，睡眠困扰出现较频繁，建议减少晚间刺激和温热操作，必要时咨询专业人士。" : "睡眠异常记录暂不集中，继续固定时间观察。",
    phlegmTrend:
      phlegmBetter > phlegmWorse
        ? "痰感记录整体偏向减轻。"
        : phlegmWorse > 0
          ? "痰感有加重记录，建议减少甜腻、夜宵和烟雾刺激，并继续观察。"
          : "痰感变化信息还不足。",
    cycleNotes: seven.map((record) => record.afterEffects.cycleChange).filter(Boolean),
    consultSignals: [...new Set(consultSignals)],
  };
}
