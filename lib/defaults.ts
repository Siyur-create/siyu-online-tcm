import type { AfterEffects, QuickDailyEntry, SymptomQuestionnaire, TongueObservation } from "./types";

export const defaultTongueObservation: TongueObservation = {
  color: "不确定",
  shape: "不确定",
  coatingColor: "不确定",
  coatingTexture: "不确定",
  tip: "不确定",
  edge: "不确定",
  sublingual: "不确定",
};

export const defaultQuestionnaire: SymptomQuestionnaire = {
  chiefComplaint: { main: "", intensity: "" },
  coldHeat: { preference: "", coldHandsFeet: "", dryBitterThroat: "" },
  energy: { fatigue: false, heaviness: false, sweating: "", tension: false },
  digestion: { appetite: "", bloatingReflux: false, stool: "" },
  phlegmBreath: { throatPhlegm: false, phlegmType: "", chestStuffiness: false },
  sleep: { hardToSleep: false, dreams: false, earlyWake: false, wakeTime: "", hardReturnSleep: false, daytimeEnergy: "" },
  emotion: { mood: "", stress: "", chestSighNeck: false },
  cycle: { phase: "", amount: "", color: "", cramps: "", coldBellyBackBreastMood: false },
  lifestyle: {
    lateNight: false,
    stimulants: false,
    coldSpicyGreasySweet: false,
    sedentary: false,
    exercise: "",
    moxibustion: false,
    medications: false,
    medicationTypes: [],
    pregnancy: "",
  },
  severeSignals: {
    feverInfection: false,
    chestPainBreathPalpitation: false,
    severeAbdominalPain: false,
    unknownBleeding: false,
    suddenMenstrualAbnormal: false,
    skinDamageOrNumbness: false,
    diabetesNeuropathy: false,
    severeInsomniaMental: false,
    suddenTongueWithSystemic: false,
    suddenSevereWorsening: false,
  },
};

export const defaultAfterEffects: AfterEffects = {
  didMoxibustion: false,
  comfortScore: 3,
  sleepScore: 3,
  acupoints: [],
  minutesByPoint: {},
  bodyFeeling: "",
  dryMouth: false,
  irritable: false,
  worseSleep: false,
  sweating: false,
  acne: false,
  phlegmChange: "",
  bloatingChange: "",
  cycleChange: "",
};

export const defaultQuickDailyEntry: QuickDailyEntry = {
  date: new Date().toISOString().slice(0, 10),
  energyScore: 3,
  sleepScore: 3,
  phlegmLevel: "无",
  tensionLevel: "无",
  appetite: "一般",
  stool: "正常",
  cyclePhase: "不确定",
  actions: [],
  reaction: "无变化",
  note: "",
};
