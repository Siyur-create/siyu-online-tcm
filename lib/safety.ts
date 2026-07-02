import type { RiskFlags, SymptomQuestionnaire } from "./types";

export function evaluateRisk(questionnaire: SymptomQuestionnaire): RiskFlags {
  const reasons: string[] = [];
  const { severeSignals, lifestyle, cycle } = questionnaire;

  if (severeSignals.feverInfection) reasons.push("发烧、急性感染或急性炎症明显");
  if (severeSignals.chestPainBreathPalpitation) reasons.push("胸痛、呼吸困难或心悸明显");
  if (severeSignals.severeAbdominalPain) reasons.push("剧烈腹痛");
  if (severeSignals.unknownBleeding) reasons.push("不明原因出血");
  if (severeSignals.suddenMenstrualAbnormal || cycle.amount === "明显异常") reasons.push("月经量突然显著异常或持续异常");
  if (["怀孕", "可能怀孕", "备孕"].includes(lifestyle.pregnancy)) reasons.push("怀孕、疑似怀孕或备孕关键期");
  if (severeSignals.skinDamageOrNumbness) reasons.push("皮肤破损、感染或感觉迟钝区域");
  if (severeSignals.diabetesNeuropathy) reasons.push("糖尿病周围神经病变或明显感觉迟钝");
  if (severeSignals.severeInsomniaMental) reasons.push("严重失眠、躁动或明显精神症状");
  if (severeSignals.suddenTongueWithSystemic) reasons.push("舌象突然明显异常并伴随全身症状");
  if (severeSignals.suddenSevereWorsening) reasons.push("用户描述为严重、突然或持续加重的情况");

  const watchedMedication = lifestyle.medications && lifestyle.medicationTypes.some((item) =>
    ["精神科药物", "抗凝药", "激素类药物", "降糖药"].includes(item),
  );
  if (watchedMedication && (severeSignals.suddenSevereWorsening || severeSignals.severeInsomniaMental)) {
    reasons.push("正在服用重点药物且症状明显变化");
  }

  return {
    blocked: reasons.length > 0,
    reasons,
    medicationNotice: lifestyle.medications && lifestyle.medicationTypes.includes("精神科药物"),
    pregnancyRelated: ["怀孕", "备孕", "可能怀孕"].includes(lifestyle.pregnancy),
  };
}

export const safetyReminder =
  "本工具仅用于中医养生辅助观察，不构成医学结论或医疗建议。如有明显不适、急性症状、持续异常或正在接受医疗照护，请咨询医生或执业中医师。";
