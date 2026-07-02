"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getQuestionnaire } from "@/lib/storage";
import { evaluateRisk } from "@/lib/safety";
import type { RiskFlags } from "@/lib/types";

export default function SafetyPage() {
  const [risk, setRisk] = useState<RiskFlags | null>(null);

  useEffect(() => setRisk(evaluateRisk(getQuestionnaire())), []);

  return (
    <div className="grid">
      <PageHeader eyebrow="3 / 6 安全分流" title="先判断能不能输出具体艾灸方案" description="安全风险优先于穴位推荐。出现急性、严重、突然或持续加重信号时，系统会暂停具体艾灸方案。" />
      {risk?.blocked ? (
        <section className="panel risk">
          <h3><ShieldAlert size={20} style={{ display: "inline", verticalAlign: "-4px" }} /> 当前建议先咨询专业人士</h3>
          <p>你当前填写的信息中存在需要优先确认的风险因素。本工具暂不建议给出具体艾灸方案。请优先咨询医生或执业中医师，确认没有急性或需要专业处理的问题后，再考虑日常养生调理。</p>
          <div className="grid section">
            {risk.reasons.map((reason) => <span className="tag" key={reason}>{reason}</span>)}
          </div>
          {risk.medicationNotice ? <p className="notice soft">睡眠、出汗、口干、食欲、情绪、月经等变化可能与药物、压力、作息和身体状态共同有关，不应全部归因于体质。建议记录变化，并在复诊时反馈给医生。</p> : null}
          <div className="actions">
            <Link className="btn primary" href="/results">查看观察性结果</Link>
            <Link className="btn" href="/questionnaire">返回修改问卷</Link>
          </div>
        </section>
      ) : (
        <section className="panel soft">
          <h3><ShieldCheck size={20} style={{ display: "inline", verticalAlign: "-4px" }} /> 暂未触发强制拦截</h3>
          <p>系统没有在你当前填写的信息中发现必须优先暂停具体建议的风险因素。后续结果仍只会使用“倾向”“可能”“观察中”的表达，不给医学结论，也不提供用药、方剂或针刺内容。</p>
          {risk?.medicationNotice ? <p className="notice risk">你勾选了精神科药物：睡眠、出汗、口干、食欲、情绪、月经等变化不应全部归因于体质，建议记录并复诊反馈。</p> : null}
          <div className="actions">
            <Link className="btn primary" href="/results">生成今日身体天气</Link>
            <Link className="btn" href="/questionnaire">返回修改问卷</Link>
          </div>
        </section>
      )}
    </div>
  );
}
