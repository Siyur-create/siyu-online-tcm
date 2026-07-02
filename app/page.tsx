import Link from "next/link";
import { BookOpen, ClipboardList, LineChart } from "lucide-react";

const cards = [
  { href: "/tongue", icon: ClipboardList, title: "开始今日记录", text: "先记录舌象和身体信号，再生成今日身体天气。" },
  { href: "/trends", icon: LineChart, title: "查看趋势", text: "看最近睡眠、精神、痰感、紧绷和反馈变化。" },
  { href: "/acupoints", icon: BookOpen, title: "穴位库", text: "按痰湿、虚寒、睡眠、经期、压力、脾胃筛选。" },
];

export default function Home() {
  return (
    <div className="mobile-home">
      <section className="home-hero">
        <span className="tag">小范围朋友测试版</span>
        <h1>Siyu 的线上中医</h1>
        <h2>今天的身体天气怎么样？</h2>
        <p>记录舌象、睡眠、经期、情绪和身体信号，获得温和的养生建议。</p>
        <div className="home-actions">
          <Link className="btn primary" href="/tongue">开始今日记录</Link>
          <Link className="btn" href="/trends">查看趋势</Link>
          <Link className="btn" href="/acupoints">穴位库</Link>
        </div>
        <p className="home-safe">仅作养生辅助观察，不替代医生诊断。</p>
      </section>

      <section className="grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link className="card app-card" href={card.href} key={card.href}>
              <Icon size={22} />
              <div>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="notice soft small">
        这是小范围测试版，仅用于个人养生记录和体验反馈。本工具不构成医疗诊断或治疗建议，不替代医生或执业中医师。请勿在急性症状、异常出血、疑似怀孕、胸痛、呼吸困难、严重失眠等情况下自行艾灸。
      </section>
      <div className="actions">
        <Link className="btn" href="/about">查看完整说明</Link>
        <Link className="btn" href="/privacy">隐私说明</Link>
      </div>
    </div>
  );
}
