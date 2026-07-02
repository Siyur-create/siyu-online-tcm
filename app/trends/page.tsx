"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { clearAllLocalData, getRecords } from "@/lib/storage";
import { summarizeTrends } from "@/lib/trends";
import type { DailyRecord } from "@/lib/types";

const levelValue = { 无: 0, 轻: 1, 中: 2, 重: 3 } as const;

function fallbackSleep(record: DailyRecord) {
  if (record.quickEntry) return record.quickEntry.sleepScore;
  const bad = [record.questionnaire.sleep.hardToSleep, record.questionnaire.sleep.earlyWake, record.questionnaire.sleep.hardReturnSleep, record.afterEffects.worseSleep].filter(Boolean).length;
  return Math.max(1, 5 - bad);
}

function fallbackEnergy(record: DailyRecord) {
  if (record.quickEntry) return record.quickEntry.energyScore;
  return record.questionnaire.energy.fatigue || record.questionnaire.sleep.daytimeEnergy === "睡醒仍累" ? 2 : 4;
}

function metricBar(label: string, value: number, max: number, suffix = "") {
  return (
    <div className="metric-row" key={label}>
      <span>{label}</span>
      <div className="metric-track"><i style={{ width: `${Math.max(8, (value / max) * 100)}%` }} /></div>
      <strong>{value}{suffix}</strong>
    </div>
  );
}

export default function TrendsPage() {
  const [records, setRecords] = useState<DailyRecord[]>([]);
  useEffect(() => setRecords(getRecords()), []);
  const summary = summarizeTrends(records);
  const seven = records.slice(0, 7).reverse();

  function clearData() {
    clearAllLocalData();
    setRecords([]);
  }

  const weatherCounts = new Map<string, number>();
  const reactionCounts = new Map<string, number>();
  const actionGood = new Map<string, number>();
  const actionBad = new Map<string, number>();
  records.slice(0, 7).forEach((record) => {
    const weather = record.primaryPattern?.key.replace("倾向", "") ?? record.generatedTendencies[0]?.key.replace("倾向", "") ?? "观察中";
    weatherCounts.set(weather, (weatherCounts.get(weather) ?? 0) + 1);
    const reaction = record.quickEntry?.reaction;
    if (reaction) reactionCounts.set(reaction, (reactionCounts.get(reaction) ?? 0) + 1);
    record.quickEntry?.actions.forEach((action) => {
      if (reaction === "舒服" || reaction === "痰感减轻") actionGood.set(action, (actionGood.get(action) ?? 0) + 1);
      if (["口干", "烦躁", "睡眠变浅", "长痘"].includes(reaction ?? "")) actionBad.set(action, (actionBad.get(action) ?? 0) + 1);
    });
  });

  const phlegmSeries = seven.map((record) => record.quickEntry ? levelValue[record.quickEntry.phlegmLevel] : record.questionnaire.phlegmBreath.throatPhlegm ? 2 : 0);
  const tensionSeries = seven.map((record) => record.quickEntry ? levelValue[record.quickEntry.tensionLevel] : record.questionnaire.energy.tension ? 2 : 0);

  return (
    <div className="grid">
      <PageHeader eyebrow="趋势报告" title="近 7 天身体信号趋势" description="用简单图表看最近主要问题有没有减轻、哪些做法感觉更好、哪些做法后出现口干或睡眠变浅。" />
      <div className="actions">
        <button className="btn warn" type="button" onClick={clearData}>清空本地记录</button>
        <Link className="btn" href="/quick-entry">一键录入今日信息</Link>
        <Link className="btn" href="/tongue">新增完整记录</Link>
      </div>
      {!records.length ? (
        <section className="panel">
          <h3>还没有记录</h3>
          <p>先完成舌象、问卷和结果保存，或用“一键录入今日信息”建立第一条记录。</p>
          <Link className="btn primary" href="/quick-entry">一键录入今日信息</Link>
        </section>
      ) : (
        <>
          <section className="grid two">
            <article className="card">
              <h3>最近 7 天睡眠质量</h3>
              <div className="sparkline">{seven.map((record, index) => <span key={record.id} style={{ height: `${fallbackSleep(record) * 18}%` }} title={`第${index + 1}天`} />)}</div>
              <p className="small">1 分较差，5 分较好。</p>
            </article>
            <article className="card">
              <h3>最近 7 天精神状态</h3>
              <div className="sparkline energy">{seven.map((record, index) => <span key={record.id} style={{ height: `${fallbackEnergy(record) * 18}%` }} title={`第${index + 1}天`} />)}</div>
              <p className="small">来自快记；没有快记时用问卷疲惫感保守估算。</p>
            </article>
          </section>

          <section className="grid two">
            <article className="card">
              <h3>痰感趋势</h3>
              {phlegmSeries.map((value, index) => metricBar(`第 ${index + 1} 条`, value, 3))}
            </article>
            <article className="card">
              <h3>身体紧绷趋势</h3>
              {tensionSeries.map((value, index) => metricBar(`第 ${index + 1} 条`, value, 3))}
            </article>
          </section>

          <section className="grid two">
            <article className="card">
              <h3>主要身体天气分布</h3>
              {[...weatherCounts.entries()].map(([label, count]) => metricBar(label, count, 7, "次"))}
            </article>
            <article className="card">
              <h3>艾灸/按揉/泡脚后反应统计</h3>
              {[...reactionCounts.entries()].length ? [...reactionCounts.entries()].map(([label, count]) => metricBar(label, count, 7, "次")) : <p>还没有快记反应。</p>}
            </article>
          </section>

          <section className="grid two">
            <article className="panel soft">
              <h3>哪些做法后感觉更好？</h3>
              {[...actionGood.entries()].length ? [...actionGood.entries()].map(([label, count]) => <p key={label}>{label}：记录到舒服 {count} 次</p>) : <p>还没有足够记录。</p>}
            </article>
            <article className="panel risk">
              <h3>哪些做法后需要谨慎？</h3>
              {[...actionBad.entries()].length ? [...actionBad.entries()].map(([label, count]) => <p key={label}>{label}：出现口干、烦躁、睡眠变浅或长痘 {count} 次</p>) : <p>暂未记录到明显不适反应。</p>}
            </article>
          </section>

          <section className="grid two">
            <div className="panel"><h3>睡眠变化</h3><p>{summary.sleepTrend}</p></div>
            <div className="panel"><h3>痰感变化</h3><p>{summary.phlegmTrend}</p></div>
          </section>
          {summary.consultSignals.length ? (
            <section className="panel risk">
              <h3>需要优先咨询医生或执业中医师的连续异常</h3>
              <div className="options">{summary.consultSignals.map((item) => <span className="tag" key={item}>{item}</span>)}</div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
