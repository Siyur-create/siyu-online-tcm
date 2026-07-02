"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardList, Save, TrendingUp } from "lucide-react";
import { AcupointDiagram } from "@/components/AcupointDiagram";
import { PageHeader } from "@/components/PageHeader";
import { generateDailyRecord, getPatternDetail } from "@/lib/rules";
import { getQuestionnaire, getTongueImage, getTongueObservation, saveRecord } from "@/lib/storage";
import type { DailyRecord } from "@/lib/types";

export default function ResultsPage() {
  const [record, setRecord] = useState<DailyRecord | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setRecord(generateDailyRecord(getTongueObservation(), getQuestionnaire(), getTongueImage()));
  }, []);

  if (!record) return null;
  const primary = record.primaryPattern;
  const detail = getPatternDetail(primary?.key);
  const action = record.actionPlan;
  const plan = record.recommendationPlan;

  return (
    <div className="grid">
      <PageHeader eyebrow="4 / 6 今日身体天气" title="今天先看一个首要信号" description="结果只用于养生观察。系统会先按主诉、症状数量、舌象匹配和风险因素排优先级，再给今天最该做什么。" />

      {record.riskFlags.blocked ? (
        <section className="panel risk">
          <h3>安全分流已触发</h3>
          <p>你当前填写的信息中存在需要优先确认的风险因素。本工具暂不建议给出具体艾灸方案。</p>
          <div className="options">{record.riskFlags.reasons.map((reason) => <span className="tag" key={reason}>{reason}</span>)}</div>
        </section>
      ) : null}

      <section className="primary-weather">
        <div>
          <span className="tag">今日首要信号</span>
          <h1>{primary?.key.replace("倾向", "") ?? "身体信号观察中"}</h1>
          <p>{detail?.means ?? "目前信息还不足，建议先连续记录 3-7 天，看哪些信号反复出现。"}</p>
        </div>
        <div className="weather-stats">
          <div><strong>{primary?.severity ?? "观察中"}</strong><span>严重程度</span></div>
          <div><strong>{primary?.confidence ?? "低"}</strong><span>置信度</span></div>
        </div>
      </section>

      {action ? (
        <section className="panel">
          <span className="tag"><ClipboardList size={15} /> 今日行动清单</span>
          <div className="action-list section">
            <p><strong>1. 今天最应该做：</strong>{action.mostImportant}</p>
            <p><strong>2. 可以辅助做：</strong>{action.supportive}</p>
            <p><strong>3. 今天先不要做：</strong>{action.avoidToday}</p>
            <p><strong>4. 需要观察：</strong>{action.observe.join("、")}</p>
          </div>
        </section>
      ) : null}

      <section className="grid two">
        <article className="card">
          <h3>为什么优先看它？</h3>
          <div className="options section">
            {(primary?.evidence.slice(0, 5) ?? ["目前信息不足，建议继续记录。"]).map((item) => <span className="tag" key={item}>{item}</span>)}
          </div>
        </article>
        <article className="card">
          <h3>它可能对应哪些生活表现？</h3>
          <div className="options section">
            {(detail?.life ?? ["睡眠、精神、饮食和身体感还需要连续观察。"]).map((item) => <span className="tag" key={item}>{item}</span>)}
          </div>
        </article>
      </section>

      <section className="grid two">
        <article className="card soft">
          <h3>今天先做什么</h3>
          <p>{detail?.first ?? "先选一种低风险动作，例如散步、热敷或轻柔按揉，并记录身体反应。"}</p>
        </article>
        <article className="card risk">
          <h3>这些情况不适合继续自我调理</h3>
          <div className="options section">
            {(detail?.notSelfCare ?? ["严重、突然或持续加重的异常信号"]).map((item) => <span className="tag" key={item}>{item}</span>)}
          </div>
        </article>
      </section>

      <section className="panel">
        <h3>次要信号</h3>
        <div className="grid two section">
          {(record.secondaryPatterns?.length ? record.secondaryPatterns : []).map((item) => (
            <div className="mini-card" key={item.key}>
              <strong>{item.key}</strong>
              <span>{item.severity} / 置信度 {item.confidence}</span>
            </div>
          ))}
          {!record.secondaryPatterns?.length ? <p className="muted">暂时没有需要并列处理的次要信号。</p> : null}
        </div>
        {record.deprioritizedPatterns?.length ? <details className="section"><summary>暂不优先处理</summary><p>{record.deprioritizedPatterns.map((item) => item.key).join("、")}</p></details> : null}
      </section>

      {plan ? (
        <section className="grid">
          <h2>今日建议</h2>
          <div className="grid three">
            <div className="card"><span className="tag weather">强烈推荐</span>{plan.strong.map((item) => <p key={item}>{item}</p>)}</div>
            <div className="card"><span className="tag">可以考虑</span>{plan.consider.map((item) => <p key={item}>{item}</p>)}</div>
            <div className="card risk"><span className="tag">今日暂不建议</span>{plan.avoid.map((item) => <p key={item}>{item}</p>)}</div>
          </div>
          <article className="card soft">
            <h3>如果要艾灸</h3>
            <p><strong>今天是否适合艾灸：</strong>{plan.moxibustion.suitability}</p>
            <p><strong>原因：</strong>{plan.moxibustion.reason}</p>
            {plan.moxibustion.points.length ? <div className="grid three">{plan.moxibustion.points.map((point) => <div className="mini-card" key={point.name}><strong>{point.priority}. {point.name}</strong><span>{point.minutes}</span></div>)}</div> : <p>今天不列具体艾灸穴位。</p>}
            <p><strong>总时长：</strong>{plan.moxibustion.totalTime}　<strong>一周频率：</strong>{plan.moxibustion.weeklyFrequency}</p>
            <div className="grid two">
              <div><h3>停止条件</h3><div className="options">{plan.moxibustion.stopWhen.map((item) => <span className="tag" key={item}>{item}</span>)}</div></div>
              <div><h3>灸后记录</h3><div className="options">{plan.moxibustion.record.map((item) => <span className="tag" key={item}>{item}</span>)}</div></div>
            </div>
          </article>
        </section>
      ) : null}

      <section className="panel">
        <h2>今日推荐穴位</h2>
        <p>默认只显示 2-3 个最相关穴位。完整列表可到穴位库查看。</p>
        <div className="grid three">
          {(record.recommendedAcupoints ?? []).map((point) => (
            <article className="mini-card point-card" key={point.name}>
              <strong>{point.name}</strong>
              <span>{point.usage} / {point.duration}</span>
              <p>{point.reason}</p>
              <p><strong>找法：</strong>{point.location}</p>
              <details>
                <summary>查看图示</summary>
                <AcupointDiagram name={point.name} />
              </details>
              <p><strong>停止条件：</strong>{point.stopWhen.join("、")}</p>
            </article>
          ))}
          {!record.recommendedAcupoints?.length ? <p className="muted">当前风险信息下不展示今日推荐穴位。</p> : null}
        </div>
      </section>

      {record.riskFlags.medicationNotice ? <div className="notice risk">睡眠、出汗、口干、食欲、情绪、月经等变化可能与药物、压力、作息和身体状态共同有关，不应全部归因于体质。建议记录变化，并在复诊时反馈给医生。</div> : null}

      <div className="actions result-actions">
        <button className="btn primary" type="button" onClick={() => { saveRecord(record); setSaved(true); }}><Save size={17} /> 保存今日记录</button>
        <Link className="btn" href="/quick-entry"><ClipboardList size={17} /> 一键录入今日信息</Link>
        <Link className="btn" href="/trends"><TrendingUp size={17} /> 查看趋势</Link>
        <Link className="btn" href="/feedback">录入反馈</Link>
      </div>
      {saved ? <p className="tag">今日记录已保存，趋势页会纳入统计</p> : null}
    </div>
  );
}
