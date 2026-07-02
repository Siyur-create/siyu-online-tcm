"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { AcupointDiagram } from "@/components/AcupointDiagram";
import { PageHeader } from "@/components/PageHeader";
import { acupoints } from "@/data/acupoints";

const filters = ["全部", "痰湿", "虚寒", "睡眠", "经期", "压力", "脾胃"] as const;

function matchesFilter(pointText: string, filter: string) {
  if (filter === "全部") return true;
  const map: Record<string, string[]> = {
    痰湿: ["痰", "湿", "胸闷", "沉重"],
    虚寒: ["小腹冷", "虚寒", "疲惫", "气虚"],
    睡眠: ["睡眠", "心烦", "紧张", "阴虚"],
    经期: ["女性周期", "痛经", "经前", "小腹冷"],
    压力: ["压力", "情绪", "胸闷", "叹气", "焦虑"],
    脾胃: ["脾胃", "胃", "腹胀", "食欲"],
  };
  return map[filter]?.some((word) => pointText.includes(word));
}

export default function AcupointsPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("全部");
  const [diagram, setDiagram] = useState<string | null>(null);
  const list = useMemo(() => {
    return acupoints.filter((point) => {
      const text = `${point.name} ${point.code} ${point.meridian} ${point.suitable.join(" ")} ${point.unsuitable.join(" ")}`;
      return text.includes(query.trim()) && matchesFilter(text, filter);
    });
  }, [filter, query]);

  return (
    <div className="grid">
      <PageHeader eyebrow="穴位库" title="按状态找穴位" description="普通用户定位可能有误，图示只帮助理解大概位置，具体定位建议结合专业图谱或专业人士指导。" />
      <section className="panel compact-panel">
        <label className="field">
          搜索穴位或状态
          <input className="input big-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="例如：足三里、睡眠、痰湿、经期" />
        </label>
        <div className="options section">
          {filters.map((item) => (
            <button className={`choice ${filter === item ? "active" : ""}`} type="button" key={item} onClick={() => setFilter(item)}>
              {item}
            </button>
          ))}
        </div>
      </section>
      <section className="grid">
        {list.map((point) => (
          <article className="card acupoint-list-card" key={point.id}>
            <div>
              <span className="tag weather">{point.name} {point.code}</span>
              <h3>{point.meridian}</h3>
              <p>{point.suitable.slice(0, 3).join("、")}</p>
            </div>
            <div className="actions">
              <button className="btn" type="button" onClick={() => setDiagram(point.name)}>查看图示</button>
            </div>
            <details>
              <summary>查看详情</summary>
              <p><strong>找法：</strong>{point.location}</p>
              <p><strong>艾灸建议：</strong>{point.moxibustion}</p>
              <p><strong>按揉建议：</strong>{point.massage}</p>
              <h3>适合</h3>
              <div className="options">{point.suitable.map((item) => <span className="tag" key={item}>{item}</span>)}</div>
              <h3 className="section">不适合 / 风险</h3>
              <div className="options">{[...point.unsuitable, ...point.risks].map((item) => <span className="tag" key={item}>{item}</span>)}</div>
            </details>
          </article>
        ))}
        {!list.length ? <p className="notice soft">没有找到匹配穴位，可以换一个关键词。</p> : null}
      </section>
      {diagram ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`${diagram} 图示`}>
          <div className="modal-card diagram-modal">
            <button className="modal-close" type="button" onClick={() => setDiagram(null)} aria-label="关闭图示"><X size={20} /></button>
            <h2>{diagram} 图示</h2>
            <AcupointDiagram name={diagram} />
            <button className="btn primary" type="button" onClick={() => setDiagram(null)}>关闭</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
