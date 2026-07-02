"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { defaultQuestionnaire } from "@/lib/defaults";
import { getQuestionnaire, saveQuestionnaire } from "@/lib/storage";
import type { SymptomQuestionnaire } from "@/lib/types";

type Path = [keyof SymptomQuestionnaire, string];

const steps = [
  { title: "今天最明显的不舒服是什么？", note: "先选一个最困扰你的方向。它会影响结果页的优先级排序。", modules: ["chiefComplaint"] },
  { title: "寒热与精力", note: "看今天是偏冷、偏热，还是低电量、沉重感更明显。", modules: ["coldHeat", "energy"] },
  { title: "脾胃、大便和痰湿", note: "这些问题会帮助判断湿重、痰感和脾胃负担是否需要优先看。", modules: ["digestion", "phlegmBreath"] },
  { title: "睡眠、情绪和身体紧绷", note: "睡眠浅、压力、胸闷和肩颈紧会影响是否优先按揉和放松。", modules: ["sleep", "emotion"] },
  { title: "女性周期", note: "周期相关的冷感、痛经、经量和经色需要单独观察。", modules: ["cycle"] },
  { title: "生活因素与用药风险", note: "熬夜、饮食、用药、孕期和急性信号会影响建议边界。", modules: ["lifestyle", "severeSignals"] },
] satisfies { title: string; note: string; modules: (keyof SymptomQuestionnaire)[] }[];

const singleQuestions: { module: keyof SymptomQuestionnaire; key: string; label: string; options: string[] }[] = [
  { module: "chiefComplaint", key: "main", label: "今天最明显的不舒服是什么？", options: ["喉咙痰感/胸闷", "困倦沉重", "怕冷或小腹冷", "睡眠不好", "压力紧绷", "口干上火感", "经期不适", "脾胃腹胀", "其他/不确定"] },
  { module: "chiefComplaint", key: "intensity", label: "这个不舒服大概有多明显？", options: ["轻", "中", "重"] },
  { module: "coldHeat", key: "preference", label: "最近更怕冷还是怕热？", options: ["怕冷", "怕热", "都没有", "忽冷忽热"] },
  { module: "coldHeat", key: "coldHandsFeet", label: "手脚是否发凉？", options: ["经常", "偶尔", "不明显"] },
  { module: "coldHeat", key: "dryBitterThroat", label: "是否口干、口苦、咽干？", options: ["明显", "偶尔", "没有"] },
  { module: "energy", key: "sweating", label: "是否容易出汗或盗汗？", options: ["无", "容易出汗", "盗汗"] },
  { module: "digestion", key: "appetite", label: "胃口如何？", options: ["正常", "食欲差", "容易饿", "吃一点就胀"] },
  { module: "digestion", key: "stool", label: "大便情况", options: ["正常", "偏稀", "黏腻不爽", "偏干", "便秘", "不规律"] },
  { module: "phlegmBreath", key: "phlegmType", label: "痰的感觉", options: ["清稀", "黏稠", "黄痰", "咳不出", "无"] },
  { module: "sleep", key: "wakeTime", label: "常醒时间", options: ["1-3点", "3-5点", "5点后", "不固定"] },
  { module: "sleep", key: "daytimeEnergy", label: "白天精神如何？", options: ["好", "一般", "差", "睡醒仍累"] },
  { module: "emotion", key: "mood", label: "最近情绪更接近", options: ["稳定", "焦虑", "烦躁", "低落", "憋闷", "精神亢奋但身体累"] },
  { module: "emotion", key: "stress", label: "最近压力是否明显？", options: ["明显", "一般", "不明显"] },
  { module: "cycle", key: "phase", label: "当前处于", options: ["经前", "经期", "经后", "排卵期附近", "不确定"] },
  { module: "cycle", key: "amount", label: "经量", options: ["正常", "比平时少", "比平时多", "明显异常"] },
  { module: "cycle", key: "color", label: "经色", options: ["鲜红", "暗红", "淡红", "褐色", "有血块", "不适用"] },
  { module: "cycle", key: "cramps", label: "痛经", options: ["无", "轻微", "明显", "严重"] },
  { module: "lifestyle", key: "exercise", label: "最近是否运动？", options: ["有", "少", "无"] },
  { module: "lifestyle", key: "pregnancy", label: "是否怀孕、备孕、哺乳或可能怀孕？", options: ["无", "怀孕", "备孕", "哺乳", "可能怀孕"] },
];

const booleanGroups = [
  {
    title: "B. 精力与身体感",
    module: "energy" as const,
    items: [
      ["fatigue", "最近疲惫、困倦、睡不醒"],
      ["heaviness", "身体沉重、头重、四肢发沉"],
      ["tension", "小腿、肩颈、下颌或胸口紧绷"],
    ],
  },
  {
    title: "C-D. 脾胃、痰湿与呼吸道",
    module: "digestion" as const,
    items: [
      ["bloatingReflux", "腹胀、嗳气或反酸"],
    ],
    extra: { module: "phlegmBreath" as const, items: [["throatPhlegm", "喉咙有痰或异物感"], ["chestStuffiness", "胸闷、总想叹气"]] },
  },
  {
    title: "E. 睡眠",
    module: "sleep" as const,
    items: [
      ["hardToSleep", "入睡困难"],
      ["dreams", "多梦"],
      ["earlyWake", "容易凌晨醒"],
      ["hardReturnSleep", "醒后难以再睡"],
    ],
  },
  {
    title: "F-G. 情绪与女性周期",
    module: "emotion" as const,
    items: [["chestSighNeck", "经常胸口堵、叹气、肩颈紧"]],
    extra: { module: "cycle" as const, items: [["coldBellyBackBreastMood", "小腹冷、腰酸、乳房胀或经前情绪波动"]] },
  },
  {
    title: "H. 生活因素与用药",
    module: "lifestyle" as const,
    items: [
      ["lateNight", "最近熬夜"],
      ["stimulants", "喝咖啡、浓茶或酒"],
      ["coldSpicyGreasySweet", "吃冷饮、生冷、辛辣、油腻或甜食"],
      ["sedentary", "久坐"],
      ["moxibustion", "最近做过艾灸"],
      ["medications", "正在服药"],
    ],
  },
  {
    title: "安全分流：是否存在以下情况？",
    module: "severeSignals" as const,
    items: [
      ["feverInfection", "发烧、急性感染或急性炎症明显"],
      ["chestPainBreathPalpitation", "胸痛、呼吸困难或心悸明显"],
      ["severeAbdominalPain", "剧烈腹痛"],
      ["unknownBleeding", "不明原因出血"],
      ["suddenMenstrualAbnormal", "月经量突然显著异常并持续"],
      ["skinDamageOrNumbness", "皮肤破损、感染或感觉迟钝区域"],
      ["diabetesNeuropathy", "糖尿病周围神经病变或明显感觉迟钝"],
      ["severeInsomniaMental", "严重失眠、躁动或明显精神症状"],
      ["suddenTongueWithSystemic", "舌象突然明显异常并伴随全身症状"],
      ["suddenSevereWorsening", "任何严重、突然或持续加重的情况"],
    ],
  },
];

const medicationTypes = ["精神科药物", "激素类药物", "抗凝药", "降糖药", "其他"];

export default function QuestionnairePage() {
  const [form, setForm] = useState<SymptomQuestionnaire>(defaultQuestionnaire);
  const [saved, setSaved] = useState(false);
  const [step, setStep] = useState(0);
  const currentStep = steps[step];
  const stepModules = new Set<keyof SymptomQuestionnaire>(currentStep.modules);

  useEffect(() => setForm(getQuestionnaire()), []);

  function setNested(path: Path, value: unknown) {
    const [module, key] = path;
    setForm((prev) => ({ ...prev, [module]: { ...prev[module], [key]: value } }));
    setSaved(false);
  }

  function valueOf(module: keyof SymptomQuestionnaire, key: string) {
    return (form[module] as unknown as Record<string, unknown>)[key];
  }

  function toggleMedication(type: string) {
    const current = form.lifestyle.medicationTypes;
    const next = current.includes(type) ? current.filter((item) => item !== type) : [...current, type];
    setNested(["lifestyle", "medicationTypes"], next);
  }

  function save() {
    saveQuestionnaire(form);
    setSaved(true);
  }

  function saveAndNext() {
    saveQuestionnaire(form);
    setSaved(true);
    setStep((prev) => Math.min(prev + 1, steps.length - 1));
  }

  return (
    <div className="grid">
      <PageHeader eyebrow="2 / 6 今日问询" title="用选择题记录近期身体状态" description="尽量按最近 3-7 天的常见状态填写。严重、突然、持续加重的异常信号会触发安全分流。" />
      <section className="panel compact-panel">
        <div className="step-topline">
          <div>
            <span className="tag">第 {step + 1} 步 / 共 {steps.length} 步</span>
            <h3 className="section">{currentStep.title}</h3>
            <p className="small">{currentStep.note}</p>
          </div>
          <div className="step-dots" aria-label="问卷进度">
            {steps.map((item, index) => (
              <button
                aria-label={`跳到${item.title}`}
                className={`step-dot ${index === step ? "active" : ""} ${index < step ? "done" : ""}`}
                key={item.title}
                type="button"
                onClick={() => setStep(index)}
              />
            ))}
          </div>
        </div>
      </section>
      <section className="grid two">
        {singleQuestions.filter((q) => stepModules.has(q.module)).map((q) => (
          <div className="card" key={`${q.module}.${q.key}`}>
            <label><strong>{q.label}</strong></label>
            <div className="options section">
              {q.options.map((option) => (
                <button
                  aria-label={`${q.label}: ${option}`}
                  className={`choice ${valueOf(q.module, q.key) === option ? "active" : ""}`}
                  key={option}
                  type="button"
                  onClick={() => setNested([q.module, q.key], option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {booleanGroups.filter((group) => stepModules.has(group.module) || Boolean(group.extra && stepModules.has(group.extra.module))).map((group) => (
        <section className={`panel ${group.module === "severeSignals" ? "risk" : ""}`} key={group.title}>
          <h3>{group.title}</h3>
          <div className="grid two section">
            {[...group.items.map((item) => ({ module: group.module, item })), ...((group.extra?.items ?? []).map((item) => ({ module: group.extra!.module, item })))]
              .map(({ module, item }) => {
                const [key, label] = item;
                const active = Boolean(valueOf(module, key));
                return (
                  <button aria-label={`${label}: ${active ? "已选择" : "未选择"}`} className={`choice ${active ? "active" : ""}`} key={`${module}.${key}`} type="button" onClick={() => setNested([module, key], !active)}>
                    {label}
                  </button>
                );
              })}
          </div>
        </section>
      ))}

      {form.lifestyle.medications && stepModules.has("lifestyle") ? (
        <section className="panel risk">
          <h3>正在服用的重点药物</h3>
          <p className="small">睡眠、出汗、口干、食欲、情绪、月经等变化可能与药物、压力、作息和身体状态共同有关，不应全部归因于体质。建议记录变化，并在复诊时反馈给医生。</p>
          <div className="options">
            {medicationTypes.map((type) => (
              <button aria-label={`重点药物: ${type}`} className={`choice ${form.lifestyle.medicationTypes.includes(type) ? "active" : ""}`} key={type} type="button" onClick={() => toggleMedication(type)}>
                {type}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <div className="actions questionnaire-actions">
        <button className="btn" type="button" disabled={step === 0} onClick={() => setStep((prev) => Math.max(prev - 1, 0))}><ArrowLeft size={17} /> 上一步</button>
        <button className="btn primary" type="button" onClick={save}><Save size={17} /> 保存问卷</button>
        {step < steps.length - 1 ? (
          <button className="btn" type="button" onClick={saveAndNext}>保存并继续 <ArrowRight size={17} /></button>
        ) : (
          <Link className="btn" href="/safety">进入安全判断</Link>
        )}
      </div>
      {saved ? <p className="tag">问卷已保存到本地浏览器</p> : null}
    </div>
  );
}
