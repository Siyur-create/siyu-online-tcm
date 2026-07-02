"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { generateDailyRecord } from "@/lib/rules";
import { getQuestionnaire, getTongueImage, getTongueObservation, makeDefaultQuickEntry, saveQuickEntry } from "@/lib/storage";
import type { QuickDailyEntry } from "@/lib/types";

const levels = ["无", "轻", "中", "重"] as const;
const scores = [1, 2, 3, 4, 5];
const actions: QuickDailyEntry["actions"] = ["艾灸", "按揉", "泡脚", "散步"];
const reactions: QuickDailyEntry["reaction"][] = ["舒服", "无变化", "口干", "烦躁", "睡眠变浅", "长痘", "痰感减轻", "其他"];

export default function QuickEntryPage() {
  const [entry, setEntry] = useState<QuickDailyEntry>(makeDefaultQuickEntry());
  const [saved, setSaved] = useState(false);

  function set<K extends keyof QuickDailyEntry>(key: K, value: QuickDailyEntry[K]) {
    setEntry((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function toggleAction(action: QuickDailyEntry["actions"][number]) {
    setEntry((prev) => ({
      ...prev,
      actions: prev.actions.includes(action) ? prev.actions.filter((item) => item !== action) : [...prev.actions, action],
    }));
    setSaved(false);
  }

  function save() {
    saveQuickEntry(entry, () => generateDailyRecord(getTongueObservation(), getQuestionnaire(), getTongueImage()));
    setSaved(true);
  }

  return (
    <div className="grid">
      <PageHeader eyebrow="快速记录" title="一键录入今日信息" description="这不是重新问诊，只记录今天的关键指标和做完后的反应，方便趋势页看变化。" />
      <section className="grid two">
        <div className="card">
          <h3>今天精神：{entry.energyScore} / 5</h3>
          <div className="options">{scores.map((score) => <button className={`choice ${entry.energyScore === score ? "active" : ""}`} key={score} type="button" onClick={() => set("energyScore", score)}>{score}</button>)}</div>
        </div>
        <div className="card">
          <h3>睡眠质量：{entry.sleepScore} / 5</h3>
          <div className="options">{scores.map((score) => <button className={`choice ${entry.sleepScore === score ? "active" : ""}`} key={score} type="button" onClick={() => set("sleepScore", score)}>{score}</button>)}</div>
        </div>
        <div className="card">
          <h3>痰感</h3>
          <div className="options">{levels.map((level) => <button className={`choice ${entry.phlegmLevel === level ? "active" : ""}`} key={level} type="button" onClick={() => set("phlegmLevel", level)}>{level}</button>)}</div>
        </div>
        <div className="card">
          <h3>身体紧绷</h3>
          <div className="options">{levels.map((level) => <button className={`choice ${entry.tensionLevel === level ? "active" : ""}`} key={level} type="button" onClick={() => set("tensionLevel", level)}>{level}</button>)}</div>
        </div>
        <div className="card">
          <h3>胃口</h3>
          <div className="options">{(["差", "一般", "好"] as const).map((value) => <button className={`choice ${entry.appetite === value ? "active" : ""}`} key={value} type="button" onClick={() => set("appetite", value)}>{value}</button>)}</div>
        </div>
        <div className="card">
          <h3>大便</h3>
          <div className="options">{(["正常", "偏稀", "黏腻", "偏干"] as const).map((value) => <button className={`choice ${entry.stool === value ? "active" : ""}`} key={value} type="button" onClick={() => set("stool", value)}>{value}</button>)}</div>
        </div>
      </section>
      <section className="panel">
        <h3>今天做了什么？</h3>
        <div className="options section">{actions.map((action) => <button className={`choice ${entry.actions.includes(action) ? "active" : ""}`} key={action} type="button" onClick={() => toggleAction(action)}>{action}</button>)}</div>
      </section>
      <section className="panel">
        <h3>做完后的反应</h3>
        <div className="options section">{reactions.map((reaction) => <button className={`choice ${entry.reaction === reaction ? "active" : ""}`} key={reaction} type="button" onClick={() => set("reaction", reaction)}>{reaction}</button>)}</div>
      </section>
      <section className="grid two">
        <label className="field">经期状态<input className="input" value={entry.cyclePhase} onChange={(event) => set("cyclePhase", event.target.value)} /></label>
        <label className="field">补充备注<textarea className="textarea" value={entry.note} onChange={(event) => set("note", event.target.value)} placeholder="例如：饭后散步后胃胀轻一点；泡脚后口干等" /></label>
      </section>
      <div className="actions">
        <button className="btn primary" type="button" onClick={save}>保存今日快记</button>
        <Link className="btn" href="/trends">查看趋势</Link>
      </div>
      {saved ? <p className="tag">已保存到最近一条记录；如果还没有记录，系统会自动建立今天的记录。</p> : null}
    </div>
  );
}
