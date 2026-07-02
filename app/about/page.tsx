import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export default function AboutPage() {
  return (
    <div className="grid">
      <PageHeader eyebrow="说明" title="关于 Siyu 的线上中医" description="这是一个小范围朋友测试版，用来帮助你记录身体信号，并温和选择今天的养生方式。" />
      <section className="panel">
        <h3>它能做什么</h3>
        <p>记录舌象、睡眠、经期、情绪和身体信号；根据问卷和舌象选择，输出今日身体天气；给出温和的生活养生建议；推荐少量重点穴位；支持保存今日记录、录入反馈和查看趋势。</p>
      </section>
      <section className="panel risk">
        <h3>测试版安全提示</h3>
        <p>这是小范围测试版，仅用于个人养生记录和体验反馈。本工具不构成医疗诊断或治疗建议，不替代医生或执业中医师。请勿在急性症状、异常出血、疑似怀孕、胸痛、呼吸困难、严重失眠等情况下自行艾灸。</p>
      </section>
      <section className="grid two">
        <Link className="card app-card" href="/privacy">
          <div><h3>隐私说明</h3><p>了解本地保存、清空记录和不上传数据。</p></div>
        </Link>
        <Link className="card app-card" href="/disclaimer">
          <div><h3>免责声明</h3><p>了解适用边界、艾灸风险和高风险情况。</p></div>
        </Link>
      </section>
      <section className="panel">
        <h3>添加到手机主屏幕</h3>
        <p>iPhone：用 Safari 打开网页，点分享按钮，选择“添加到主屏幕”。Android：用 Chrome 打开网页，点菜单，选择“添加到主屏幕”或“安装应用”。添加后名称会显示为“线上中医”。</p>
      </section>
    </div>
  );
}
