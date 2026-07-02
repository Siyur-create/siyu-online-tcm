"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { acupoints } from "@/data/acupoints";
import { makeEmptyAfterEffects, updateLatestAfterEffects } from "@/lib/storage";
import type { AfterEffects } from "@/lib/types";

const bools: [keyof AfterEffects, string][] = [
  ["dryMouth", "灸后口干"],
  ["irritable", "灸后烦躁"],
  ["worseSleep", "睡眠变差或变浅"],
  ["sweating", "出汗明显"],
  ["acne", "皮肤长痘"],
];
const scores = [1, 2, 3, 4, 5];

export default function FeedbackPage() {
  const [form, setForm] = useState<AfterEffects>(makeEmptyAfterEffects());
  const [saved, setSaved] = useState<"ok" | "missing" | "">("");
  useEffect(() => setForm(makeEmptyAfterEffects()), []);

  function togglePoint(name: string) {
    setForm((prev) => ({
      ...prev,
      acupoints: prev.acupoints.includes(name) ? prev.acupoints.filter((item) => item !== name) : [...prev.acupoints, name],
    }));
  }

  function save() {
    setSaved(updateLatestAfterEffects(form) ? "ok" : "missing");
  }

  return (
    <div className="grid">
      <PageHeader eyebrow="6 / 6 执行反馈" title="记录艾灸或按揉后的身体反应" description="反馈会写入最近一条今日记录，用于后续 7 日趋势观察。" />
      <section className="grid two">
        <div className="card">
          <h3>做完后整体感觉：{form.comfortScore} / 5</h3>
          <div className="options">{scores.map((score) => <button className={`choice ${form.comfortScore === score ? "active" : ""}`} key={score} type="button" onClick={() => setForm((prev) => ({ ...prev, comfortScore: score }))}>{score}</button>)}</div>
        </div>
        <div className="card">
          <h3>当晚睡眠：{form.sleepScore} / 5</h3>
          <div className="options">{scores.map((score) => <button className={`choice ${form.sleepScore === score ? "active" : ""}`} key={score} type="button" onClick={() => setForm((prev) => ({ ...prev, sleepScore: score }))}>{score}</button>)}</div>
        </div>
      </section>
      <section className="panel">
        <h3>今天是否艾灸？</h3>
        <div className="options section">
          <button className={`choice ${form.didMoxibustion ? "active" : ""}`} type="button" onClick={() => setForm((prev) => ({ ...prev, didMoxibustion: true }))}>是</button>
          <button className={`choice ${!form.didMoxibustion ? "active" : ""}`} type="button" onClick={() => setForm((prev) => ({ ...prev, didMoxibustion: false }))}>否</button>
        </div>
      </section>
      <section className="panel">
        <h3>灸了或按揉了哪些穴位？</h3>
        <div className="options section">
          {acupoints.map((point) => (
            <button className={`choice ${form.acupoints.includes(point.name) ? "active" : ""}`} key={point.id} type="button" onClick={() => togglePoint(point.name)}>
              {point.name}
            </button>
          ))}
        </div>
      </section>
      <section className="grid two">
        {bools.map(([key, label]) => (
          <button className={`choice ${form[key] ? "active" : ""}`} key={key} type="button" onClick={() => setForm((prev) => ({ ...prev, [key]: !prev[key] }))}>
            {label}
          </button>
        ))}
      </section>
      <section className="grid two">
        <label className="field">
          痰感变化
          <select className="select" value={form.phlegmChange} onChange={(event) => setForm((prev) => ({ ...prev, phlegmChange: event.target.value as AfterEffects["phlegmChange"] }))}>
            <option value="">未记录</option>
            <option value="减轻">减轻</option>
            <option value="无变化">无变化</option>
            <option value="加重">加重</option>
          </select>
        </label>
        <label className="field">
          腹胀变化
          <select className="select" value={form.bloatingChange} onChange={(event) => setForm((prev) => ({ ...prev, bloatingChange: event.target.value as AfterEffects["bloatingChange"] }))}>
            <option value="">未记录</option>
            <option value="减轻">减轻</option>
            <option value="无变化">无变化</option>
            <option value="加重">加重</option>
          </select>
        </label>
      </section>
      <section className="grid two">
        <label className="field">
          灸后体感
          <textarea className="textarea" value={form.bodyFeeling} onChange={(event) => setForm((prev) => ({ ...prev, bodyFeeling: event.target.value }))} placeholder="例如：小腹暖、睡前更放松、口干、皮肤发痒等" />
        </label>
        <label className="field">
          经期变化
          <textarea className="textarea" value={form.cycleChange} onChange={(event) => setForm((prev) => ({ ...prev, cycleChange: event.target.value }))} placeholder="例如：痛经变化、经量变化、颜色变化；异常请优先咨询医生" />
        </label>
      </section>
      <div className="actions">
        <button className="btn primary" type="button" onClick={save}>保存反馈</button>
        <Link className="btn" href="/trends">查看趋势</Link>
      </div>
      {saved === "ok" ? <p className="tag">反馈已写入最近一条记录</p> : null}
      {saved === "missing" ? <p className="notice risk">还没有今日记录。请先在结果页保存今日记录，再回来写反馈。</p> : null}
    </div>
  );
}
