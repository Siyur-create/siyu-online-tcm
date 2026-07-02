import { defaultQuestionnaire, defaultTongueObservation } from "../lib/defaults";
import type { SymptomQuestionnaire, TongueObservation } from "../lib/types";

export type MockScenario = {
  id: string;
  name: string;
  note: string;
  tongue: TongueObservation;
  questionnaire: SymptomQuestionnaire;
};

export const mockScenarios: MockScenario[] = [
  {
    id: "damp-spleen",
    name: "脾虚湿重型",
    note: "困倦、痰感、齿痕、苔白腻、大便黏腻。",
    tongue: {
      ...defaultTongueObservation,
      color: "淡红",
      shape: "齿痕明显",
      coatingColor: "白厚",
      coatingTexture: "腻",
      edge: "齿痕",
    },
    questionnaire: {
      ...defaultQuestionnaire,
      chiefComplaint: { main: "喉咙痰感/胸闷", intensity: "中" },
      energy: { ...defaultQuestionnaire.energy, fatigue: true, heaviness: true },
      digestion: { ...defaultQuestionnaire.digestion, appetite: "吃一点就胀", bloatingReflux: true, stool: "黏腻不爽" },
      phlegmBreath: { ...defaultQuestionnaire.phlegmBreath, throatPhlegm: true, phlegmType: "黏稠" },
      lifestyle: { ...defaultQuestionnaire.lifestyle, coldSpicyGreasySweet: true, sedentary: true, exercise: "少", pregnancy: "无" },
    },
  },
  {
    id: "cold-cramps",
    name: "虚寒痛经型",
    note: "怕冷、手脚凉、小腹冷、痛经明显、舌淡。",
    tongue: {
      ...defaultTongueObservation,
      color: "淡白",
      shape: "正常",
      coatingColor: "薄白",
      coatingTexture: "湿润",
    },
    questionnaire: {
      ...defaultQuestionnaire,
      chiefComplaint: { main: "怕冷或小腹冷", intensity: "中" },
      coldHeat: { preference: "怕冷", coldHandsFeet: "经常", dryBitterThroat: "没有" },
      energy: { ...defaultQuestionnaire.energy, fatigue: true },
      digestion: { ...defaultQuestionnaire.digestion, stool: "偏稀" },
      cycle: { phase: "经期", amount: "正常", color: "暗红", cramps: "明显", coldBellyBackBreastMood: true },
      lifestyle: { ...defaultQuestionnaire.lifestyle, exercise: "少", pregnancy: "无" },
    },
  },
  {
    id: "stagnation",
    name: "肝郁气滞型",
    note: "压力大、胸闷、叹气、肩颈紧、经前不适。",
    tongue: {
      ...defaultTongueObservation,
      color: "淡红",
      shape: "正常",
      coatingColor: "薄白",
      coatingTexture: "薄",
      edge: "偏红",
    },
    questionnaire: {
      ...defaultQuestionnaire,
      chiefComplaint: { main: "压力紧绷", intensity: "中" },
      energy: { ...defaultQuestionnaire.energy, tension: true },
      phlegmBreath: { ...defaultQuestionnaire.phlegmBreath, chestStuffiness: true },
      sleep: { ...defaultQuestionnaire.sleep, hardToSleep: true, dreams: true, daytimeEnergy: "一般" },
      emotion: { mood: "憋闷", stress: "明显", chestSighNeck: true },
      cycle: { phase: "经前", amount: "正常", color: "暗红", cramps: "轻微", coldBellyBackBreastMood: true },
      lifestyle: { ...defaultQuestionnaire.lifestyle, sedentary: true, exercise: "少", pregnancy: "无" },
    },
  },
  {
    id: "yin-heat",
    name: "阴虚内热型",
    note: "口干、舌红少苔、睡眠浅、烦躁、便干。",
    tongue: {
      ...defaultTongueObservation,
      color: "红",
      shape: "瘦薄",
      coatingColor: "少苔",
      coatingTexture: "干",
      tip: "偏红",
    },
    questionnaire: {
      ...defaultQuestionnaire,
      chiefComplaint: { main: "口干上火感", intensity: "重" },
      coldHeat: { preference: "怕热", coldHandsFeet: "不明显", dryBitterThroat: "明显" },
      energy: { ...defaultQuestionnaire.energy, sweating: "盗汗" },
      digestion: { ...defaultQuestionnaire.digestion, stool: "偏干" },
      sleep: { ...defaultQuestionnaire.sleep, hardToSleep: true, dreams: true, earlyWake: true, daytimeEnergy: "差" },
      emotion: { mood: "烦躁", stress: "明显", chestSighNeck: false },
      lifestyle: { ...defaultQuestionnaire.lifestyle, lateNight: true, stimulants: true, exercise: "少", pregnancy: "无" },
    },
  },
  {
    id: "high-risk",
    name: "高风险拦截型",
    note: "疑似怀孕、异常出血、胸痛、严重失眠等。",
    tongue: {
      ...defaultTongueObservation,
      color: "暗红",
      coatingColor: "黄苔",
      coatingTexture: "干",
    },
    questionnaire: {
      ...defaultQuestionnaire,
      chiefComplaint: { main: "经期不适", intensity: "重" },
      sleep: { ...defaultQuestionnaire.sleep, hardToSleep: true, earlyWake: true, hardReturnSleep: true, daytimeEnergy: "差" },
      cycle: { phase: "不确定", amount: "明显异常", color: "褐色", cramps: "严重", coldBellyBackBreastMood: true },
      lifestyle: { ...defaultQuestionnaire.lifestyle, medications: true, medicationTypes: ["精神科药物"], pregnancy: "可能怀孕" },
      severeSignals: {
        ...defaultQuestionnaire.severeSignals,
        chestPainBreathPalpitation: true,
        unknownBleeding: true,
        suddenMenstrualAbnormal: true,
        severeInsomniaMental: true,
      },
    },
  },
];
