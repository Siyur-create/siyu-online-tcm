"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { generateDailyRecord } from "@/lib/rules";
import { getQuestionnaire, getTongueImage, getTongueObservation } from "@/lib/storage";
import type { DailyRecord } from "@/lib/types";

export default function RecommendationsPage() {
  const [record, setRecord] = useState<DailyRecord | null>(null);
  useEffect(() => setRecord(generateDailyRecord(getTongueObservation(), getQuestionnaire(), getTongueImage())), []);
  if (!record?.recommendationPlan) return null;
  const plan = record.recommendationPlan;

  return (
    <div className="grid">
      <PageHeader eyebrow="5 / 6 今日建议" title="按优先级做，不要一次做太多" description="按揉、散步、泡脚、热敷和艾灸分开展示。艾灸只在适合时单独列出，不和按揉混在一句里。" />
      <section className="grid three">
        <article className="card"><span className="tag weather">今日强烈推荐</span>{plan.strong.map((item) => <p key={item}>{item}</p>)}</article>
        <article className="card"><span className="tag">可以考虑</span>{plan.consider.map((item) => <p key={item}>{item}</p>)}</article>
        <article className="card risk"><span className="tag">今日暂不建议</span>{plan.avoid.map((item) => <p key={item}>{item}</p>)}</article>
      </section>
      <section className="panel soft">
        <h2>如果要艾灸</h2>
        <p><strong>今天是否适合艾灸：</strong>{plan.moxibustion.suitability}</p>
        <p><strong>原因：</strong>{plan.moxibustion.reason}</p>
        {plan.moxibustion.points.length ? <div className="grid three">{plan.moxibustion.points.map((point) => <div className="mini-card" key={point.name}><strong>{point.priority}. {point.name}</strong><span>{point.minutes}</span></div>)}</div> : <p>今天不列具体艾灸穴位。</p>}
        <p><strong>总时长：</strong>{plan.moxibustion.totalTime}</p>
        <p><strong>一周频率：</strong>{plan.moxibustion.weeklyFrequency}</p>
        <div className="grid two">
          <div><h3>停止条件</h3><div className="options">{plan.moxibustion.stopWhen.map((item) => <span className="tag" key={item}>{item}</span>)}</div></div>
          <div><h3>灸后记录</h3><div className="options">{plan.moxibustion.record.map((item) => <span className="tag" key={item}>{item}</span>)}</div></div>
        </div>
      </section>
      <div className="actions">
        <Link className="btn primary" href="/quick-entry">一键录入今日信息</Link>
        <Link className="btn" href="/feedback">记录执行后的身体反应</Link>
        <Link className="btn" href="/acupoints">查看完整穴位库</Link>
      </div>
    </div>
  );
}
