const bodyPartByPoint: Record<string, string> = {
  足三里: "小腿外侧",
  丰隆: "小腿外侧",
  三阴交: "小腿内侧",
  关元: "下腹部",
  气海: "下腹部",
  中脘: "上腹部",
  太冲: "足背",
  内关: "前臂内侧",
  膻中: "胸前正中",
  神门: "手腕内侧",
  太溪: "内踝附近",
  阴陵泉: "小腿内侧",
};

export function AcupointDiagram({ name }: { name: string }) {
  const label = bodyPartByPoint[name] ?? "大概位置";
  return (
    <div className="point-diagram" aria-label={`${name} 简洁位置示意图`}>
      <svg viewBox="0 0 220 150" role="img">
        <rect x="12" y="12" width="196" height="126" rx="8" fill="#fffaf1" stroke="#e7ded1" />
        <path d="M60 32 C78 28, 90 42, 86 62 L78 112" fill="none" stroke="#8aa48f" strokeWidth="10" strokeLinecap="round" />
        <path d="M124 30 C140 38, 144 54, 136 72 L124 116" fill="none" stroke="#8aa48f" strokeWidth="10" strokeLinecap="round" />
        <path d="M110 36 C105 58, 106 84, 112 112" fill="none" stroke="#d1b48a" strokeWidth="16" strokeLinecap="round" />
        <circle cx={name === "内关" || name === "神门" ? 62 : name === "膻中" ? 110 : name === "太冲" ? 140 : 124} cy={name === "中脘" ? 58 : name === "关元" ? 94 : name === "气海" ? 84 : name === "足三里" || name === "丰隆" || name === "三阴交" || name === "阴陵泉" || name === "太溪" ? 98 : name === "太冲" ? 116 : name === "膻中" ? 54 : 108} r="8" fill="#c96f68" />
      </svg>
      <p className="small"><strong>{label}</strong>。仅用于帮助理解大概位置，具体定位建议结合专业图谱或专业人士指导。</p>
    </div>
  );
}
