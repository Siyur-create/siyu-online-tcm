export type Confidence = "低" | "中" | "高";

export type TongueObservation = {
  color: "淡白" | "淡红" | "红" | "暗红" | "紫暗" | "不确定";
  shape: "正常" | "胖大" | "瘦薄" | "齿痕明显" | "裂纹" | "不确定";
  coatingColor: "薄白" | "白厚" | "黄苔" | "黄腻" | "少苔" | "无苔" | "不确定";
  coatingTexture: "薄" | "厚" | "腻" | "干" | "湿润" | "不确定";
  tip: "正常" | "偏红" | "红点" | "不确定";
  edge: "正常" | "偏红" | "齿痕" | "不确定";
  sublingual: "正常" | "青紫明显" | "怒张" | "未拍摄" | "不确定";
};

export type SymptomQuestionnaire = {
  chiefComplaint: {
    main: "喉咙痰感/胸闷" | "困倦沉重" | "怕冷或小腹冷" | "睡眠不好" | "压力紧绷" | "口干上火感" | "经期不适" | "脾胃腹胀" | "其他/不确定" | "";
    intensity: "轻" | "中" | "重" | "";
  };
  coldHeat: {
    preference: "怕冷" | "怕热" | "都没有" | "忽冷忽热" | "";
    coldHandsFeet: "经常" | "偶尔" | "不明显" | "";
    dryBitterThroat: "明显" | "偶尔" | "没有" | "";
  };
  energy: {
    fatigue: boolean;
    heaviness: boolean;
    sweating: "无" | "容易出汗" | "盗汗" | "";
    tension: boolean;
  };
  digestion: {
    appetite: "正常" | "食欲差" | "容易饿" | "吃一点就胀" | "";
    bloatingReflux: boolean;
    stool: "正常" | "偏稀" | "黏腻不爽" | "偏干" | "便秘" | "不规律" | "";
  };
  phlegmBreath: {
    throatPhlegm: boolean;
    phlegmType: "清稀" | "黏稠" | "黄痰" | "咳不出" | "无" | "";
    chestStuffiness: boolean;
  };
  sleep: {
    hardToSleep: boolean;
    dreams: boolean;
    earlyWake: boolean;
    wakeTime: "1-3点" | "3-5点" | "5点后" | "不固定" | "";
    hardReturnSleep: boolean;
    daytimeEnergy: "好" | "一般" | "差" | "睡醒仍累" | "";
  };
  emotion: {
    mood: "稳定" | "焦虑" | "烦躁" | "低落" | "憋闷" | "精神亢奋但身体累" | "";
    stress: "明显" | "一般" | "不明显" | "";
    chestSighNeck: boolean;
  };
  cycle: {
    phase: "经前" | "经期" | "经后" | "排卵期附近" | "不确定" | "";
    amount: "正常" | "比平时少" | "比平时多" | "明显异常" | "";
    color: "鲜红" | "暗红" | "淡红" | "褐色" | "有血块" | "不适用" | "";
    cramps: "无" | "轻微" | "明显" | "严重" | "";
    coldBellyBackBreastMood: boolean;
  };
  lifestyle: {
    lateNight: boolean;
    stimulants: boolean;
    coldSpicyGreasySweet: boolean;
    sedentary: boolean;
    exercise: "有" | "少" | "无" | "";
    moxibustion: boolean;
    medications: boolean;
    medicationTypes: string[];
    pregnancy: "怀孕" | "备孕" | "哺乳" | "可能怀孕" | "无" | "";
  };
  severeSignals: {
    feverInfection: boolean;
    chestPainBreathPalpitation: boolean;
    severeAbdominalPain: boolean;
    unknownBleeding: boolean;
    suddenMenstrualAbnormal: boolean;
    skinDamageOrNumbness: boolean;
    diabetesNeuropathy: boolean;
    severeInsomniaMental: boolean;
    suddenTongueWithSystemic: boolean;
    suddenSevereWorsening: boolean;
  };
};

export type RiskFlags = {
  blocked: boolean;
  reasons: string[];
  medicationNotice: boolean;
  pregnancyRelated: boolean;
};

export type PatternKey =
  | "脾虚湿重倾向"
  | "寒湿或虚寒倾向"
  | "肝郁气滞倾向"
  | "阴虚内热倾向"
  | "痰湿上扰倾向"
  | "气血不足倾向"
  | "睡眠恢复不足"
  | "经期寒凝或冲任失调倾向";

export type PatternTendency = {
  key: PatternKey;
  confidence: Confidence;
  score: number;
  evidence: string[];
  explanation: string;
  priorityScore?: number;
  severity?: "轻度" | "轻中度" | "中等" | "中等偏高" | "偏高";
};

export type PatternPriorityResult = {
  primaryPattern?: PatternTendency;
  secondaryPatterns: PatternTendency[];
  deprioritizedPatterns: PatternTendency[];
};

export type MoxibustionPlan = {
  title: string;
  acupoints: string[];
  reason: string;
  method: string;
  frequency: string;
  observe: string[];
  stopWhen: string[];
  cautions: string[];
};

export type WellnessRecommendation = {
  category: "艾灸" | "穴位按揉" | "饮食" | "作息运动" | "观察记录";
  title: string;
  reason: string;
  method: string;
  frequency: string;
  observe: string[];
  stopWhen: string[];
};

export type ActionPlan = {
  mostImportant: string;
  supportive: string;
  avoidToday: string;
  observe: string[];
};

export type RecommendationPlan = {
  strong: string[];
  consider: string[];
  avoid: string[];
  moxibustion: {
    suitability: "适合" | "谨慎" | "不建议";
    reason: string;
    points: { name: string; priority: number; minutes: string }[];
    totalTime: string;
    weeklyFrequency: string;
    stopWhen: string[];
    record: string[];
  };
};

export type RecommendedAcupoint = {
  name: string;
  reason: string;
  usage: "艾灸" | "按揉" | "热敷";
  location: string;
  duration: string;
  stopWhen: string[];
};

export type Acupoint = {
  id: string;
  name: string;
  code: string;
  meridian: string;
  suitable: string[];
  unsuitable: string[];
  location: string;
  moxibustion: string;
  massage: string;
  risks: string[];
};

export type AfterEffects = {
  didMoxibustion: boolean;
  comfortScore: number;
  sleepScore: number;
  acupoints: string[];
  minutesByPoint: Record<string, number>;
  bodyFeeling: string;
  dryMouth: boolean;
  irritable: boolean;
  worseSleep: boolean;
  sweating: boolean;
  acne: boolean;
  phlegmChange: "减轻" | "无变化" | "加重" | "";
  bloatingChange: "减轻" | "无变化" | "加重" | "";
  cycleChange: string;
};

export type QuickDailyEntry = {
  date: string;
  energyScore: number;
  sleepScore: number;
  phlegmLevel: "无" | "轻" | "中" | "重";
  tensionLevel: "无" | "轻" | "中" | "重";
  appetite: "差" | "一般" | "好";
  stool: "正常" | "偏稀" | "黏腻" | "偏干";
  cyclePhase: string;
  actions: ("艾灸" | "按揉" | "泡脚" | "散步")[];
  reaction: "舒服" | "无变化" | "口干" | "烦躁" | "睡眠变浅" | "长痘" | "痰感减轻" | "其他";
  note: string;
};

export type DailyRecord = {
  id: string;
  date: string;
  tongueImageUrl?: string;
  tongueObservation: TongueObservation;
  questionnaire: SymptomQuestionnaire;
  riskFlags: RiskFlags;
  generatedTendencies: PatternTendency[];
  primaryPattern?: PatternTendency;
  secondaryPatterns?: PatternTendency[];
  deprioritizedPatterns?: PatternTendency[];
  actionPlan?: ActionPlan;
  recommendationPlan?: RecommendationPlan;
  recommendedAcupoints?: RecommendedAcupoint[];
  recommendations: WellnessRecommendation[];
  userActions: string[];
  afterEffects: AfterEffects;
  quickEntry?: QuickDailyEntry;
};

export type TrendSummary = {
  commonWeather: string[];
  commonSymptoms: string[];
  commonAfterEffects: string[];
  sleepTrend: string;
  phlegmTrend: string;
  cycleNotes: string[];
  consultSignals: string[];
};
