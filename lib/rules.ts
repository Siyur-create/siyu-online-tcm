import { evaluateRisk } from "./safety";
import { acupoints } from "../data/acupoints";
import type {
  ActionPlan,
  DailyRecord,
  MoxibustionPlan,
  PatternKey,
  PatternPriorityResult,
  PatternTendency,
  RecommendationPlan,
  RecommendedAcupoint,
  SymptomQuestionnaire,
  TongueObservation,
  WellnessRecommendation,
} from "./types";

type RuleDraft = {
  key: PatternKey;
  score: number;
  evidence: string[];
  explanation: string;
};

function add(draft: RuleDraft, condition: boolean, points: number, evidence: string) {
  if (condition) {
    draft.score += points;
    draft.evidence.push(evidence);
  }
}

function confidence(score: number) {
  if (score >= 8) return "高" as const;
  if (score >= 4) return "中" as const;
  return "低" as const;
}

function tendencyFromDraft(draft: RuleDraft): PatternTendency {
  return {
    key: draft.key,
    score: draft.score,
    confidence: confidence(draft.score),
    evidence: draft.evidence.length ? draft.evidence : ["目前信息不足，建议连续记录 3-7 天后再判断。"],
    explanation: draft.explanation,
  };
}

export function analyzePatterns(tongue: TongueObservation, q: SymptomQuestionnaire): PatternTendency[] {
  const damp: RuleDraft = {
    key: "脾虚湿重倾向",
    score: 0,
    evidence: [],
    explanation:
      "你可以把它理解成：身体处理水湿、黏腻和代谢负担的能力最近偏慢，所以可能表现为困、沉、痰、腹胀、舌苔厚腻、大便不爽。",
  };
  add(damp, tongue.shape === "胖大", 2, "舌体偏胖");
  add(damp, tongue.shape === "齿痕明显" || tongue.edge === "齿痕", 2, "齿痕明显");
  add(damp, tongue.coatingColor === "白厚" || tongue.coatingTexture === "腻", 2, "苔白厚或偏腻");
  add(damp, q.energy.heaviness, 2, "身体沉重、头重或四肢发沉");
  add(damp, q.energy.fatigue || q.sleep.daytimeEnergy === "睡醒仍累", 1, "困倦、睡醒仍累");
  add(damp, q.digestion.bloatingReflux || q.digestion.appetite === "吃一点就胀", 1, "腹胀或胃部不适");
  add(damp, q.digestion.stool === "黏腻不爽" || q.digestion.stool === "偏稀", 1, "大便黏腻或偏稀");
  add(damp, q.phlegmBreath.throatPhlegm, 1, "喉咙痰感");
  add(damp, q.lifestyle.coldSpicyGreasySweet || q.lifestyle.sedentary, 1, "近期甜腻生冷较多或久坐");

  const cold: RuleDraft = {
    key: "寒湿或虚寒倾向",
    score: 0,
    evidence: [],
    explanation:
      "你可以把它理解成：身体近期偏向低温、循环和代谢启动偏慢，常见表现是怕冷、手脚凉、小腹冷、便稀、精力低。",
  };
  add(cold, q.coldHeat.preference === "怕冷", 2, "最近怕冷");
  add(cold, q.coldHeat.coldHandsFeet === "经常", 2, "手脚经常发凉");
  add(cold, tongue.color === "淡白" || tongue.color === "淡红", 1, "舌色偏淡");
  add(cold, tongue.coatingColor === "薄白" || tongue.coatingColor === "白厚", 1, "舌苔偏白");
  add(cold, q.cycle.coldBellyBackBreastMood, 1, "小腹冷、腰酸或经前身体反应");
  add(cold, q.cycle.cramps === "明显" || q.cycle.cramps === "严重", 1, "痛经明显，需要结合喜温怕冷观察");
  add(cold, q.digestion.stool === "偏稀", 1, "大便偏稀");
  add(cold, q.energy.fatigue, 1, "精力偏低");

  const stagnation: RuleDraft = {
    key: "肝郁气滞倾向",
    score: 0,
    evidence: [],
    explanation:
      "你可以把它理解成：压力、情绪和身体紧绷让身体处在一种不太流动的状态，常见表现是胸闷、叹气、肩颈紧、小腿绷、睡眠浅、经前不适。",
  };
  add(stagnation, q.phlegmBreath.chestStuffiness, 2, "胸闷或总想叹气");
  add(stagnation, q.energy.tension || q.emotion.chestSighNeck, 2, "肩颈、小腿、下颌或胸口紧绷");
  add(stagnation, ["焦虑", "烦躁", "憋闷", "低落"].includes(q.emotion.mood), 2, "情绪焦虑、烦躁、低落或憋闷");
  add(stagnation, q.emotion.stress === "明显", 1, "近期压力明显");
  add(stagnation, q.sleep.hardToSleep || q.sleep.dreams, 1, "睡眠浅、入睡难或多梦");
  add(stagnation, q.cycle.coldBellyBackBreastMood, 1, "经前乳房胀、情绪波动或身体不适");

  const heat: RuleDraft = {
    key: "阴虚内热倾向",
    score: 0,
    evidence: [],
    explanation:
      "你可以把它理解成：身体最近像处在偏干、偏热、恢复不足的状态，常见表现是口干咽干、睡眠浅、多梦、便干、烦躁或上火感。",
  };
  add(heat, tongue.color === "红" || tongue.tip === "偏红" || tongue.tip === "红点", 2, "舌色或舌尖偏红");
  add(heat, tongue.coatingColor === "少苔" || tongue.coatingColor === "无苔", 2, "少苔或无苔");
  add(heat, q.coldHeat.dryBitterThroat === "明显", 2, "口干、口苦或咽干明显");
  add(heat, q.energy.sweating === "盗汗", 1, "夜间盗汗");
  add(heat, q.emotion.mood === "烦躁", 1, "心烦或烦躁");
  add(heat, q.sleep.hardToSleep || q.sleep.dreams, 1, "睡眠浅、多梦或入睡难");
  add(heat, q.digestion.stool === "偏干" || q.digestion.stool === "便秘", 1, "大便偏干或便秘");
  add(heat, q.lifestyle.lateNight || q.lifestyle.stimulants, 1, "熬夜、咖啡浓茶酒等刺激因素");

  const phlegm: RuleDraft = {
    key: "痰湿上扰倾向",
    score: 0,
    evidence: [],
    explanation:
      "你可以把它理解成：上焦和呼吸道附近的黏滞感更明显，常见表现是喉咙痰感、胸闷、头重、困倦和舌苔厚腻。",
  };
  add(phlegm, q.phlegmBreath.throatPhlegm, 3, "喉咙有痰或异物感");
  add(phlegm, ["黏稠", "黄痰", "咳不出"].includes(q.phlegmBreath.phlegmType), 2, "痰黏、黄痰或咳不出");
  add(phlegm, tongue.coatingTexture === "厚" || tongue.coatingTexture === "腻" || tongue.coatingColor === "黄腻", 2, "舌苔厚腻");
  add(phlegm, q.phlegmBreath.chestStuffiness, 1, "胸闷");
  add(phlegm, q.energy.heaviness, 1, "头重或身体沉重");
  add(phlegm, q.energy.fatigue, 1, "困倦");
  add(phlegm, q.digestion.bloatingReflux, 1, "腹胀");

  const weak: RuleDraft = {
    key: "气血不足倾向",
    score: 0,
    evidence: [],
    explanation:
      "你可以把它理解成：身体近期像电量和恢复材料都偏不足，常见表现是乏力、头晕、睡醒仍累、舌色偏淡、经量少或色淡。",
  };
  add(weak, tongue.color === "淡白", 2, "舌色偏淡白");
  add(weak, q.energy.fatigue, 2, "乏力、疲惫或困倦");
  add(weak, q.sleep.daytimeEnergy === "睡醒仍累" || q.sleep.daytimeEnergy === "差", 1, "睡醒仍累或白天精神差");
  add(weak, q.cycle.amount === "比平时少" || q.cycle.color === "淡红", 2, "经量偏少或经色偏淡");
  add(weak, q.coldHeat.coldHandsFeet === "经常", 1, "手脚发凉");
  add(weak, q.energy.sweating === "容易出汗", 1, "容易出汗");

  const sleep: RuleDraft = {
    key: "睡眠恢复不足",
    score: 0,
    evidence: [],
    explanation:
      "你可以把它理解成：身体的夜间修复没有完成，白天可能更容易疲惫、紧绷、烦躁或对刺激更敏感。",
  };
  add(sleep, q.sleep.hardToSleep, 2, "入睡困难");
  add(sleep, q.sleep.dreams, 1, "多梦");
  add(sleep, q.sleep.earlyWake, 2, "容易凌晨醒");
  add(sleep, q.sleep.hardReturnSleep, 1, "醒后难以再睡");
  add(sleep, q.sleep.daytimeEnergy === "差" || q.sleep.daytimeEnergy === "睡醒仍累", 2, "白天精神差或睡醒仍累");
  add(sleep, q.lifestyle.lateNight, 1, "近期熬夜");

  const cycle: RuleDraft = {
    key: "经期寒凝或冲任失调倾向",
    score: 0,
    evidence: [],
    explanation:
      "你可以把它理解成：周期相关的腹部冷感、痛经、经色和情绪波动需要被单独观察，不能简单归入一种体质。",
  };
  add(cycle, ["经前", "经期"].includes(q.cycle.phase), 1, "当前处在经前或经期");
  add(cycle, q.cycle.cramps === "明显" || q.cycle.cramps === "严重", 2, "痛经明显");
  add(cycle, q.cycle.color === "暗红" || q.cycle.color === "褐色" || q.cycle.color === "有血块", 2, "经色暗、褐色或有血块");
  add(cycle, q.cycle.coldBellyBackBreastMood, 2, "小腹冷、腰酸、乳房胀或经前情绪波动");
  add(cycle, q.cycle.amount === "明显异常", 3, "经量明显异常，需要优先安全分流");

  return [damp, cold, stagnation, heat, phlegm, weak, sleep, cycle]
    .map(tendencyFromDraft)
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score)
}

export function buildWeatherTags(tendencies: PatternTendency[], q: SymptomQuestionnaire): string[] {
  const map: Record<PatternKey, string> = {
    脾虚湿重倾向: "湿重阴天",
    寒湿或虚寒倾向: "虚寒低温",
    肝郁气滞倾向: "肝郁高压",
    阴虚内热倾向: "内热干燥",
    痰湿上扰倾向: "痰湿上扰",
    气血不足倾向: "气血偏弱观察中",
    睡眠恢复不足: "睡眠恢复不足",
    经期寒凝或冲任失调倾向: "经期调养模式",
  };
  const priority = prioritizePatterns(tendencies, q);
  const ordered = [priority.primaryPattern, ...priority.secondaryPatterns].filter(Boolean) as PatternTendency[];
  const tags = ordered.filter((item) => item.confidence !== "低").map((item) => map[item.key]);
  if (q.cycle.phase === "经期" && !tags.includes("经期调养模式")) tags.push("经期调养模式");
  return tags.slice(0, 3).length ? tags.slice(0, 3) : ["身体信号观察中"];
}

function complaintBoost(key: PatternKey, q: SymptomQuestionnaire) {
  const main = q.chiefComplaint?.main;
  const intensity = q.chiefComplaint?.intensity;
  const intensityBoost = intensity === "重" ? 3 : intensity === "中" ? 2 : intensity === "轻" ? 1 : 0;
  const map: Record<string, PatternKey[]> = {
    "喉咙痰感/胸闷": ["痰湿上扰倾向", "脾虚湿重倾向", "肝郁气滞倾向"],
    困倦沉重: ["脾虚湿重倾向", "气血不足倾向", "睡眠恢复不足"],
    怕冷或小腹冷: ["寒湿或虚寒倾向", "经期寒凝或冲任失调倾向"],
    睡眠不好: ["睡眠恢复不足", "阴虚内热倾向", "肝郁气滞倾向"],
    压力紧绷: ["肝郁气滞倾向", "睡眠恢复不足"],
    口干上火感: ["阴虚内热倾向"],
    经期不适: ["经期寒凝或冲任失调倾向", "寒湿或虚寒倾向", "肝郁气滞倾向"],
    脾胃腹胀: ["脾虚湿重倾向", "痰湿上扰倾向"],
  };
  if (!main || !map[main]?.includes(key)) return 0;
  const rank = map[main].indexOf(key);
  return intensityBoost * (rank === 0 ? 3 : rank === 1 ? 0.5 : 0.2);
}

function severity(score: number) {
  if (score >= 11) return "偏高" as const;
  if (score >= 9) return "中等偏高" as const;
  if (score >= 6) return "中等" as const;
  if (score >= 4) return "轻中度" as const;
  return "轻度" as const;
}

export function prioritizePatterns(tendencies: PatternTendency[], q: SymptomQuestionnaire, riskBlocked = false): PatternPriorityResult {
  const ranked = tendencies
    .map((item) => {
      const tongueMatch = item.evidence.filter((e) => e.includes("舌") || e.includes("苔") || e.includes("齿痕")).length;
      const riskWeight = riskBlocked && (item.key === "经期寒凝或冲任失调倾向" || item.key === "睡眠恢复不足") ? 2 : 0;
      const priorityScore = item.score + tongueMatch * 0.8 + complaintBoost(item.key, q) + riskWeight;
      return { ...item, priorityScore, severity: severity(priorityScore) };
    })
    .sort((a, b) => (b.priorityScore ?? 0) - (a.priorityScore ?? 0));

  const primaryPattern = ranked[0];
  const secondaryPatterns = ranked.filter((item) => item.key !== primaryPattern?.key && item.confidence !== "低").slice(0, 2);
  const shown = new Set([primaryPattern?.key, ...secondaryPatterns.map((item) => item.key)]);
  const deprioritizedPatterns = ranked.filter((item) => !shown.has(item.key));
  return { primaryPattern, secondaryPatterns, deprioritizedPatterns };
}

const patternCopy: Record<PatternKey, { means: string; life: string[]; first: string; notSelfCare: string[] }> = {
  脾虚湿重倾向: {
    means: "身体最近处理水湿、黏腻和饮食负担的速度偏慢，所以容易困、沉、腹胀、舌苔厚、大便不爽。",
    life: ["饭后更胀", "早上起床仍困", "身体发沉", "甜腻或冷饮后更明显"],
    first: "先减轻脾胃负担：饭后散步、少甜腻冷饮、轻柔按揉足三里或丰隆。",
    notSelfCare: ["腹痛明显", "大便异常持续加重", "发热或急性感染", "症状突然明显变化"],
  },
  痰湿上扰倾向: {
    means: "身体最近处理“湿、痰、黏腻感”的能力偏慢，喉咙、胸口和头面部的黏滞感更容易被你感觉到。",
    life: ["喉咙有痰或异物感", "胸口堵或总想清嗓", "头重困倦", "舌苔厚腻", "大便黏腻"],
    first: "先从“化湿、动起来、减负担”开始，不要一上来就大面积艾灸。",
    notSelfCare: ["胸痛或呼吸困难", "黄痰伴发热", "症状持续加重", "心悸明显"],
  },
  肝郁气滞倾向: {
    means: "压力、情绪和身体紧绷让身体像处在不太流动的状态，胸口、肩颈、下颌和经前反应会更敏感。",
    life: ["胸闷叹气", "肩颈紧", "小腿或下颌紧", "睡眠浅", "经前不适"],
    first: "先让身体动起来：散步、拉伸、呼吸练习、肩颈热敷，穴位以按揉为主。",
    notSelfCare: ["胸痛", "呼吸困难", "心悸明显", "情绪或睡眠明显失控"],
  },
  阴虚内热倾向: {
    means: "身体近期偏干、偏热、恢复不足，对熬夜、辛辣、酒精和强刺激更敏感。",
    life: ["口干咽干", "睡眠浅多梦", "烦躁", "便干", "舌红少苔"],
    first: "今天先降刺激：少辛辣酒精、减少熬夜和晚间输入，穴位以轻柔按揉为主。",
    notSelfCare: ["口干咽痛快速加重", "失眠明显加重", "烦躁躁动明显", "发热或急性不适"],
  },
  寒湿或虚寒倾向: {
    means: "身体今天偏低温，循环和代谢启动慢，冷感、小腹冷、便稀和低电量会更明显。",
    life: ["怕冷", "手脚凉", "小腹冷", "大便偏稀", "精力低"],
    first: "先保暖和温和活动：腰腹脚踝保暖、温热饮食、短时泡脚或热敷。",
    notSelfCare: ["怀孕或可能怀孕", "异常出血", "腹痛原因不明", "口干烦躁上火明显"],
  },
  气血不足倾向: {
    means: "身体像电量和恢复材料偏不足，容易累、醒后不恢复、手脚凉或经量偏少。",
    life: ["乏力", "醒后仍累", "舌色偏淡", "经量偏少", "容易出汗"],
    first: "先保证规律饮食和温和活动，不要过度出汗，也不要大补大灸。",
    notSelfCare: ["头晕心悸明显", "经量持续异常", "乏力突然加重", "正在用药且状态明显变化"],
  },
  睡眠恢复不足: {
    means: "夜间修复没有完成，白天更容易疲惫、紧绷、烦躁或对刺激敏感。",
    life: ["入睡困难", "多梦", "凌晨醒", "醒后难睡", "白天精神差"],
    first: "今天先把晚间刺激降下来：咖啡因前移、睡前减少输入、做轻柔呼吸或按揉神门。",
    notSelfCare: ["严重失眠", "躁动或明显精神症状", "心悸胸痛", "正在服药且睡眠明显变化"],
  },
  经期寒凝或冲任失调倾向: {
    means: "周期相关的冷感、痛经、经色和情绪波动需要单独观察，不能简单归为一种体质。",
    life: ["痛经", "小腹冷", "经色暗或血块", "经前情绪波动", "腰酸乳房胀"],
    first: "先降低强度、保暖、热敷或轻柔按揉；经期不做激进温补。",
    notSelfCare: ["怀孕或可能怀孕", "异常出血", "经量突然显著异常", "严重腹痛"],
  },
};

export function getPatternDetail(key?: PatternKey) {
  return key ? patternCopy[key] : undefined;
}

export function buildActionPlan(priority: PatternPriorityResult, blocked: boolean): ActionPlan {
  if (blocked) {
    return {
      mostImportant: "先暂停具体艾灸方案，优先咨询医生或执业中医师确认风险。",
      supportive: "可以记录睡眠、出血、疼痛、用药和身体变化，带到复诊或咨询时使用。",
      avoidToday: "不要自行做腹部、腰骶部或多穴位长时间艾灸。",
      observe: ["是否突然加重", "是否持续异常", "胸痛/呼吸困难/心悸", "异常出血"],
    };
  }
  const key = priority.primaryPattern?.key;
  if (key === "痰湿上扰倾向" || key === "脾虚湿重倾向") {
    return {
      mostImportant: "饭后散步 15-20 分钟 + 丰隆或足三里轻柔按揉 1-3 分钟。",
      supportive: "今晚少甜腻、少冷饮、少夜宵；可短时泡脚，微微温热即可。",
      avoidToday: "不要一上来做大面积温补艾灸，不要连续多穴位长时间艾灸。",
      observe: ["喉咙痰感", "腹胀", "大便是否黏腻", "口干或睡眠是否变浅"],
    };
  }
  if (key === "肝郁气滞倾向") {
    return {
      mostImportant: "散步 20 分钟 + 太冲或内关按揉 1-3 分钟。",
      supportive: "肩颈热敷、拉伸、慢呼吸；玫瑰花茶可作为生活饮品选择。",
      avoidToday: "不要把紧绷感直接理解为需要重灸，先不用大面积艾灸。",
      observe: ["胸闷叹气", "肩颈紧", "入睡速度", "经前不适"],
    };
  }
  if (key === "阴虚内热倾向" || key === "睡眠恢复不足") {
    return {
      mostImportant: "减少晚间刺激输入，早点收屏；神门或内关轻柔按揉 1-2 分钟。",
      supportive: "少辛辣酒精，咖啡因前移，睡前做呼吸放松。",
      avoidToday: "不建议频繁艾灸或长时间泡脚。",
      observe: ["口干咽干", "烦躁", "睡眠是否变浅", "长痘"],
    };
  }
  if (key === "寒湿或虚寒倾向" || key === "经期寒凝或冲任失调倾向") {
    return {
      mostImportant: "腰腹和脚踝保暖；可热敷小腹或短时泡脚。",
      supportive: "温热饮食、降低运动强度，观察小腹冷感和经期变化。",
      avoidToday: "孕期、疑似怀孕或异常出血时不要自行艾灸关元、气海、三阴交。",
      observe: ["小腹冷感", "痛经", "经量经色", "口干烦躁"],
    };
  }
  return {
    mostImportant: "规律吃饭、轻微活动、早点休息，先把记录连续做起来。",
    supportive: "选择一种低风险动作：散步、热敷或轻柔按揉。",
    avoidToday: "不要同时叠加很多养生动作，也不要追求强刺激。",
    observe: ["睡眠", "精神", "大便", "身体紧绷"],
  };
}

export function buildRecommendationPlan(priority: PatternPriorityResult, blocked: boolean): RecommendationPlan {
  const key = priority.primaryPattern?.key;
  if (blocked) {
    return {
      strong: ["暂停具体艾灸方案", "记录异常信号和用药变化", "优先咨询医生或执业中医师"],
      consider: ["保持休息", "温水少量多次", "请家人陪同观察明显不适"],
      avoid: ["自行腹部艾灸", "三阴交/合谷/关元/气海等可能涉及孕期风险的刺激", "把异常出血或胸痛归因于体质"],
      moxibustion: { suitability: "不建议", reason: "当前存在安全拦截因素。", points: [], totalTime: "今天不做", weeklyFrequency: "待专业确认后再说", stopWhen: ["任何急性或持续加重信号"], record: ["症状时间", "用药变化", "经量或出血变化"] },
    };
  }
  if (key === "痰湿上扰倾向" || key === "脾虚湿重倾向") {
    return {
      strong: ["饭后散步 15-20 分钟", "丰隆按揉 1-3 分钟", "今晚少甜腻、少冷饮、少夜宵"],
      consider: ["足三里按揉 1-3 分钟", "短时泡脚，微微温热即可", "陈皮水或温水可作为生活饮品选择"],
      avoid: ["大面积温补艾灸", "长时间灸关元/气海", "夜宵、甜腻和久坐叠加"],
      moxibustion: { suitability: "谨慎", reason: "湿重痰感优先动起来和减负担，艾灸只做小范围短时。", points: [{ name: "足三里", priority: 1, minutes: "每侧 8-10 分钟" }, { name: "丰隆", priority: 2, minutes: "每侧 5-8 分钟" }], totalTime: "总时长 20 分钟内", weeklyFrequency: "每周 2-3 次", stopWhen: ["口干", "烦躁", "咽痛", "睡眠变浅", "长痘"], record: ["痰感", "腹胀", "大便", "口干和睡眠"] },
    };
  }
  if (key === "肝郁气滞倾向") {
    return {
      strong: ["散步 20 分钟", "太冲按揉 1-3 分钟", "肩颈热敷 10 分钟"],
      consider: ["内关按揉", "拉伸或轻瑜伽", "玫瑰花茶可作为生活饮品选择"],
      avoid: ["把压力紧绷直接当成需要重灸", "连续多穴位长时间艾灸", "睡前高强度运动"],
      moxibustion: { suitability: "谨慎", reason: "压力紧绷型信号优先按揉、运动和放松。", points: [], totalTime: "今天可先不灸", weeklyFrequency: "如尝试，先每周 1-2 次并短时", stopWhen: ["胸痛", "心悸", "烦躁加重", "睡眠变浅"], record: ["胸闷", "肩颈紧", "叹气", "睡眠"] },
    };
  }
  if (key === "阴虚内热倾向" || key === "睡眠恢复不足") {
    return {
      strong: ["今晚减少刺激输入并早点收屏", "少辛辣、酒精和熬夜", "神门或内关轻柔按揉 1-2 分钟"],
      consider: ["睡前呼吸练习", "温水少量饮用", "安静拉伸 5-10 分钟"],
      avoid: ["频繁艾灸", "泡脚太久或泡到大汗", "睡前咖啡、浓茶、酒精"],
      moxibustion: { suitability: "不建议", reason: "口干、睡眠浅、烦躁或少苔时，温热刺激可能让不适更明显。", points: [], totalTime: "今天不灸", weeklyFrequency: "先暂停观察", stopWhen: ["口干咽痛", "烦躁", "失眠加重", "长痘"], record: ["口干", "睡眠", "烦躁", "皮肤反应"] },
    };
  }
  if (key === "寒湿或虚寒倾向" || key === "经期寒凝或冲任失调倾向") {
    return {
      strong: ["腰腹和脚踝保暖", "热敷小腹 10-15 分钟", "温热饮食，少生冷"],
      consider: ["短时泡脚，微微温热即可", "足三里按揉", "经期降低运动强度"],
      avoid: ["孕期或疑似怀孕时刺激三阴交/关元/气海", "异常出血时自行艾灸", "口干烦躁时强温补"],
      moxibustion: { suitability: "适合", reason: "在无孕期、异常出血和急性症状前提下，可考虑小范围温和艾灸。", points: [{ name: "足三里", priority: 1, minutes: "每侧 8-10 分钟" }, { name: "关元", priority: 2, minutes: "8-10 分钟" }, { name: "三阴交", priority: 3, minutes: "每侧 5 分钟，谨慎" }], totalTime: "总时长 25 分钟内", weeklyFrequency: "每周 2-3 次", stopWhen: ["口干咽痛", "烦躁失眠", "经量异常", "腹痛原因不明"], record: ["小腹冷", "痛经", "经量经色", "睡眠"] },
    };
  }
  return {
    strong: ["规律吃饭", "散步 10-20 分钟", "今晚早点休息"],
    consider: ["轻柔按揉足三里", "热敷肩颈", "短时记录身体反馈"],
    avoid: ["一次叠加太多方法", "追求强刺激", "长时间艾灸"],
    moxibustion: { suitability: "谨慎", reason: "当前信息不足，先低风险观察。", points: [], totalTime: "先不灸或短时", weeklyFrequency: "连续记录后再决定", stopWhen: ["任何不适加重"], record: ["睡眠", "精神", "大便", "紧绷"] },
  };
}

export function buildRecommendedAcupoints(priority: PatternPriorityResult, blocked: boolean): RecommendedAcupoint[] {
  if (blocked) return [];
  const key = priority.primaryPattern?.key;
  const names =
    key === "痰湿上扰倾向" || key === "脾虚湿重倾向" ? ["丰隆", "足三里", "阴陵泉"] :
    key === "肝郁气滞倾向" ? ["太冲", "内关", "膻中"] :
    key === "阴虚内热倾向" || key === "睡眠恢复不足" ? ["神门", "内关", "太溪"] :
    key === "寒湿或虚寒倾向" || key === "经期寒凝或冲任失调倾向" ? ["足三里", "关元", "三阴交"] :
    ["足三里", "内关"];
  const plan = buildRecommendationPlan(priority, blocked);
  return names.slice(0, 3).map((name) => {
    const point = acupoints.find((item) => item.name === name);
    const moxiPoint = plan.moxibustion.points.find((item) => item.name === name);
    const usage: RecommendedAcupoint["usage"] = moxiPoint && plan.moxibustion.suitability === "适合" ? "艾灸" : name === "膻中" ? "热敷" : "按揉";
    return {
      name,
      reason: key ? `${priority.primaryPattern?.key.replace("倾向", "")}相关，适合作为今日低风险观察点。` : "用于低风险日常观察。",
      usage,
      location: point?.location ?? "请结合专业图谱定位。",
      duration: usage === "艾灸" ? (moxiPoint?.minutes ?? "5-10 分钟") : usage === "热敷" ? "5-10 分钟" : "1-3 分钟",
      stopWhen: point?.risks.slice(0, 2) ?? ["任何不适加重时停止"],
    };
  });
}

function moxiPlanFor(tendencies: PatternTendency[]): MoxibustionPlan | null {
  const keys = tendencies.map((item) => item.key);
  const strongKeys = tendencies.filter((item) => item.confidence !== "低").map((item) => item.key);
  if (strongKeys.includes("阴虚内热倾向")) {
    return {
      title: "今天不建议频繁艾灸，优先按揉和作息修复",
      acupoints: ["太溪", "内关", "神门"],
      reason: "口干、睡眠浅、烦躁或少苔等信号出现时，强温热刺激可能让口干、咽痛、失眠或长痘更明显。",
      method: "以轻柔按揉为主，不做强刺激；晚间减少辛辣、酒精、熬夜和强输入。",
      frequency: "按揉每日 1 次，每穴 1-2 分钟；艾灸先暂停或减少。",
      observe: ["口干咽干", "烦躁", "睡眠深浅", "皮肤长痘"],
      stopWhen: ["口干咽痛加重", "烦躁或失眠加重", "长痘明显", "出现急性不适"],
      cautions: ["不提供用药或方剂内容", "症状明显时建议专业咨询"],
    };
  }
  if (strongKeys.includes("肝郁气滞倾向")) {
    return {
      title: "压力紧绷型信号：优先按揉，不默认重灸",
      acupoints: ["太冲", "内关", "膻中"],
      reason: "胸闷、叹气、肩颈紧和情绪憋闷更适合先做放松、呼吸和轻柔按揉。",
      method: "每穴轻柔按揉 1-3 分钟，膻中可热敷；配合散步、拉伸和慢呼吸。",
      frequency: "每日 1 次，压力明显时可短时加一次；不追求酸痛。",
      observe: ["胸闷", "叹气", "肩颈紧绷", "睡眠"],
      stopWhen: ["胸痛或呼吸困难", "按揉后更烦躁", "心悸明显", "任何突然加重"],
      cautions: ["胸痛、呼吸困难、心悸明显时不要用穴位替代就医"],
    };
  }
  if (strongKeys.includes("寒湿或虚寒倾向") || strongKeys.includes("经期寒凝或冲任失调倾向")) {
    return {
      title: "偏寒信号：小范围、短时间温和艾灸",
      acupoints: ["关元", "气海", "足三里", "三阴交"],
      reason: "怕冷、手脚凉、小腹冷或痛经偏寒时，可考虑温和短时的腹部和下肢调养。",
      method: "每次选 2-3 个穴位，每穴 5-15 分钟，以温热舒适为度，保持通风。",
      frequency: "每周 2-3 次，避开身体明显上火或睡眠变浅时。",
      observe: ["小腹冷感", "痛经", "经色", "睡眠", "口干咽痛"],
      stopWhen: ["口干咽痛", "烦躁失眠", "长痘明显", "经量异常", "腹痛原因不明"],
      cautions: ["孕期、疑似怀孕、备孕关键期禁用或必须专业指导", "异常出血先就医"],
    };
  }
  if (strongKeys.includes("脾虚湿重倾向") || strongKeys.includes("痰湿上扰倾向") || keys.includes("脾虚湿重倾向") || keys.includes("痰湿上扰倾向")) {
    return {
      title: "湿重痰感：温和扶脾化湿组合",
      acupoints: ["足三里", "中脘", "阴陵泉", "丰隆"],
      reason: "困重、腹胀、痰感、苔厚腻和大便不爽更适合温和调脾胃、配合轻运动。",
      method: "每次选 2-4 个穴位，每穴 5-15 分钟；丰隆、阴陵泉也可用按揉替代。",
      frequency: "每周 2-4 次，不要追求越久越好。",
      observe: ["腹胀", "痰感", "大便", "困重感", "睡眠"],
      stopWhen: ["口干", "烦躁", "咽痛", "失眠变浅", "皮肤长痘加重"],
      cautions: ["保持通风，避免烟雾刺激", "局部皮肤破损或感觉迟钝区域不要艾灸"],
    };
  }
  return null;
}

export function buildRecommendations(tendencies: PatternTendency[], blocked: boolean): WellnessRecommendation[] {
  if (blocked) {
    return [
      {
        category: "观察记录",
        title: "先做安全确认，不输出具体艾灸方案",
        reason: "你填写的信息中存在需要优先确认的风险因素。",
        method: "请优先咨询医生或执业中医师，确认没有急性或需要专业处理的问题后，再考虑日常养生调理。",
        frequency: "今天先暂停自行艾灸。",
        observe: ["症状是否持续", "是否突然加重", "用药后变化", "经量或出血变化"],
        stopWhen: ["出现胸痛、呼吸困难、剧烈腹痛、不明出血、严重失眠或明显精神症状"],
      },
    ];
  }

  const moxi = moxiPlanFor(tendencies);
  const items: WellnessRecommendation[] = [];
  if (moxi) {
    items.push({
      category: "艾灸",
      title: moxi.title,
      reason: moxi.reason,
      method: `${moxi.method} 候选穴位：${moxi.acupoints.join("、")}。`,
      frequency: moxi.frequency,
      observe: moxi.observe,
      stopWhen: moxi.stopWhen,
    });
  }

  items.push(
    {
      category: "穴位按揉",
      title: "不适合艾灸或怕上火时，先用轻柔按揉",
      reason: "按揉风险更低，适合睡眠浅、压力型紧绷、口干或不确定状态。",
      method: "太冲、内关、膻中、神门、太溪可按状态选择。每穴 1-3 分钟，力度以舒适酸胀为度。",
      frequency: "每日 1 次，睡前或紧绷明显时短时使用。",
      observe: ["胸闷", "紧绷", "心烦", "入睡速度"],
      stopWhen: ["胸痛或呼吸困难", "按揉后更不适", "局部疼痛破损"],
    },
    {
      category: "饮食",
      title: "今天饮食以减负为主",
      reason: "饮食先减少刺激和黏腻负担，比追求补益更稳妥。",
      method: "湿重少甜腻、少冷饮、少夜宵；虚寒少生冷、温热饮食；内热少辛辣酒精、避免熬夜；气滞规律吃饭，避免压力性暴食；经期避免过度寒凉和过度温补。",
      frequency: "连续观察 3-7 天。",
      observe: ["腹胀", "大便", "痰感", "口干", "经期反应"],
      stopWhen: ["胃痛腹痛明显", "经量异常", "症状持续加重"],
    },
    {
      category: "作息运动",
      title: "用轻运动和睡眠修复帮助身体回到可观察状态",
      reason: "睡眠、压力、久坐和饮食会明显影响舌象与身体感。",
      method: "睡眠浅时减少晚间刺激输入，咖啡因前移；湿重困倦饭后散步、轻微出汗；气滞紧绷做拉伸、散步、呼吸或瑜伽；虚寒注意保暖和温和运动；经期降低强度。",
      frequency: "每天 10-30 分钟，按体力调整。",
      observe: ["睡眠", "精神", "身体紧绷", "出汗后感受"],
      stopWhen: ["心悸胸闷明显", "头晕", "经期不适加重", "运动后持续不适"],
    },
    {
      category: "观察记录",
      title: "连续记录 3-7 天，看趋势而不是看单次结论",
      reason: "舌象受光线、饮食、拍摄角度影响大，单次照片不能单独判断身体状态。",
      method: "记录睡眠、痰感、腹胀、大便、经期变化，以及艾灸后口干、烦躁、失眠或长痘。",
      frequency: "每天 1 次，最好固定在早晨或晚间。",
      observe: ["睡眠是否改善", "痰感是否减少", "腹胀是否减轻", "大便是否改善", "经期是否变化"],
      stopWhen: ["出现严重、突然或持续加重的异常信号"],
    },
  );

  return items;
}

export function generateDailyRecord(tongue: TongueObservation, q: SymptomQuestionnaire, image?: string): DailyRecord {
  const riskFlags = evaluateRisk(q);
  const generatedTendencies = analyzePatterns(tongue, q);
  const priority = prioritizePatterns(generatedTendencies, q, riskFlags.blocked);
  const actionPlan = buildActionPlan(priority, riskFlags.blocked);
  const recommendationPlan = buildRecommendationPlan(priority, riskFlags.blocked);
  const recommendedAcupoints = buildRecommendedAcupoints(priority, riskFlags.blocked);
  const recommendations = buildRecommendations(generatedTendencies, riskFlags.blocked);
  return {
    id: new Date().toISOString(),
    date: new Date().toISOString().slice(0, 10),
    tongueImageUrl: image,
    tongueObservation: tongue,
    questionnaire: q,
    riskFlags,
    generatedTendencies,
    primaryPattern: priority.primaryPattern,
    secondaryPatterns: priority.secondaryPatterns,
    deprioritizedPatterns: priority.deprioritizedPatterns,
    actionPlan,
    recommendationPlan,
    recommendedAcupoints,
    recommendations,
    userActions: [],
    afterEffects: {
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
    },
  };
}
