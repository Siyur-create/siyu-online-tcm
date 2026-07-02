"use client";

import { defaultAfterEffects, defaultQuestionnaire, defaultQuickDailyEntry, defaultTongueObservation } from "./defaults";
import type { AfterEffects, DailyRecord, QuickDailyEntry, SymptomQuestionnaire, TongueObservation } from "./types";

const TONGUE_KEY = "body-weather:tongue";
const IMAGE_KEY = "body-weather:image";
const QUESTIONNAIRE_KEY = "body-weather:questionnaire";
const RECORDS_KEY = "body-weather:records";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getTongueObservation() {
  return readJson<TongueObservation>(TONGUE_KEY, defaultTongueObservation);
}

export function saveTongueObservation(value: TongueObservation) {
  writeJson(TONGUE_KEY, value);
}

export function getTongueImage() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(IMAGE_KEY) ?? "";
}

export function saveTongueImage(value: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(IMAGE_KEY, value);
}

export function getQuestionnaire() {
  return readJson<SymptomQuestionnaire>(QUESTIONNAIRE_KEY, defaultQuestionnaire);
}

export function saveQuestionnaire(value: SymptomQuestionnaire) {
  writeJson(QUESTIONNAIRE_KEY, value);
}

export function getRecords() {
  return readJson<DailyRecord[]>(RECORDS_KEY, []);
}

export function saveRecord(record: DailyRecord) {
  const records = getRecords();
  const next = [record, ...records.filter((item) => item.id !== record.id)].slice(0, 60);
  writeJson(RECORDS_KEY, next);
}

export function updateLatestAfterEffects(afterEffects: AfterEffects) {
  const records = getRecords();
  if (!records.length) return false;
  const [latest, ...rest] = records;
  writeJson(RECORDS_KEY, [{ ...latest, afterEffects }, ...rest]);
  return true;
}

export function saveQuickEntry(entry: QuickDailyEntry, makeRecord: () => DailyRecord) {
  const records = getRecords();
  if (records.length) {
    const [latest, ...rest] = records;
    writeJson(RECORDS_KEY, [{ ...latest, quickEntry: entry }, ...rest]);
    return latest.id;
  }
  const record = { ...makeRecord(), quickEntry: entry };
  saveRecord(record);
  return record.id;
}

export function makeEmptyAfterEffects() {
  return structuredClone(defaultAfterEffects);
}

export function makeDefaultQuickEntry() {
  return { ...defaultQuickDailyEntry, date: new Date().toISOString().slice(0, 10) };
}

export function clearAllLocalData() {
  if (typeof window === "undefined") return;
  [TONGUE_KEY, IMAGE_KEY, QUESTIONNAIRE_KEY, RECORDS_KEY].forEach((key) => window.localStorage.removeItem(key));
}
