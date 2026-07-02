import { PageHeader } from "@/components/PageHeader";

export default function DisclaimerPage() {
  return (
    <div className="grid">
      <PageHeader eyebrow="免责声明" title="请先看安全边界" description="这个工具只适合做中医养生辅助观察，不适合处理急性或高风险情况。" />
      <section className="panel risk">
        <h3>它不是什么</h3>
        <p>本工具仅用于中医养生辅助观察，不构成诊断、治疗、处方或医疗建议，不替代医生或执业中医师。</p>
      </section>
      <section className="panel">
        <h3>艾灸风险</h3>
        <p>艾灸存在烫伤、过敏、感染、烟雾刺激等风险。任何口干、烦躁、睡眠变浅、咽痛、长痘或局部不适加重，都应减少或暂停。</p>
      </section>
      <section className="panel">
        <h3>这些情况先咨询专业人士</h3>
        <div className="options">
          {["孕期", "疑似怀孕", "备孕关键期", "异常出血", "胸痛", "呼吸困难", "心悸", "发烧", "急性炎症", "严重失眠", "精神状态明显异常"].map((item) => <span className="tag" key={item}>{item}</span>)}
        </div>
      </section>
      <section className="panel">
        <h3>正在服药的人</h3>
        <p>正在服用精神科药物、抗凝药、激素类药物、降糖药等用户，不要自行把睡眠、出汗、口干、食欲、情绪、月经等变化全部归因于体质。建议记录变化，并在复诊或咨询时反馈给医生。</p>
      </section>
    </div>
  );
}
