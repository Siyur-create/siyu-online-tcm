"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Camera, Save } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { defaultTongueObservation } from "@/lib/defaults";
import { getTongueImage, getTongueObservation, saveTongueImage, saveTongueObservation } from "@/lib/storage";
import type { TongueObservation } from "@/lib/types";

const fields: { key: keyof TongueObservation; label: string; options: string[] }[] = [
  { key: "color", label: "舌色", options: ["淡白", "淡红", "红", "暗红", "紫暗", "不确定"] },
  { key: "shape", label: "舌形", options: ["正常", "胖大", "瘦薄", "齿痕明显", "裂纹", "不确定"] },
  { key: "coatingColor", label: "舌苔颜色", options: ["薄白", "白厚", "黄苔", "黄腻", "少苔", "无苔", "不确定"] },
  { key: "coatingTexture", label: "舌苔厚薄", options: ["薄", "厚", "腻", "干", "湿润", "不确定"] },
  { key: "tip", label: "舌尖", options: ["正常", "偏红", "红点", "不确定"] },
  { key: "edge", label: "舌边", options: ["正常", "偏红", "齿痕", "不确定"] },
  { key: "sublingual", label: "舌下络脉", options: ["正常", "青紫明显", "怒张", "未拍摄", "不确定"] },
];

export default function TonguePage() {
  const [image, setImage] = useState("");
  const [form, setForm] = useState<TongueObservation>(defaultTongueObservation);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setImage(getTongueImage());
    setForm(getTongueObservation());
  }, []);

  function onFile(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      setImage(result);
      saveTongueImage(result);
    };
    reader.readAsDataURL(file);
  }

  function update<K extends keyof TongueObservation>(key: K, value: TongueObservation[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function save() {
    saveTongueObservation(form);
    saveTongueImage(image);
    setSaved(true);
  }

  return (
    <div className="grid">
      <PageHeader
        eyebrow="1 / 6 舌象上传"
        title="上传舌象照片，并手动选择观察字段"
        description="第一版不做自动图像判断，照片只做参考。后续可接入多模态模型先识别候选特征，再由用户确认。"
      />
      <section className="grid two">
        <div className="panel">
          <h3><Camera size={18} style={{ display: "inline", verticalAlign: "-3px" }} /> 舌头照片</h3>
          <p className="small">尽量在早晨自然光下拍摄；不开美颜、不加滤镜；拍摄前避免咖啡、浓茶、酒、辛辣和染色食物；舌头自然伸出，不要过度用力。</p>
          <div className="image-preview">
            {image ? <img src={image} alt="舌象照片预览" /> : <span className="muted">上传后将在这里预览</span>}
          </div>
          <div className="actions">
            <label className="btn">
              选择照片
              <input type="file" accept="image/*" capture="environment" hidden onChange={(event) => onFile(event.target.files?.[0])} />
            </label>
            <button className="btn" type="button" onClick={() => { setImage(""); saveTongueImage(""); }}>清除照片</button>
          </div>
        </div>
        <div className="panel">
          <h3>舌象观察字段</h3>
          <p className="small">看不准就选“不确定”。舌象不能单独判断身体状态，需要结合问卷和连续记录。</p>
          <div className="grid">
            {fields.map((field) => (
              <div className="field" key={field.key}>
                <label>{field.label}</label>
                <div className="options">
                  {field.options.map((option) => (
                    <button
                      aria-label={`${field.label}: ${option}`}
                      className={`choice ${form[field.key] === option ? "active" : ""}`}
                      key={option}
                      type="button"
                      onClick={() => update(field.key, option as never)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="actions">
            <button className="btn primary" type="button" onClick={save}><Save size={17} /> 保存舌象</button>
            <Link className="btn" href="/questionnaire">继续今日问询</Link>
          </div>
          {saved ? <p className="tag">已保存到本地浏览器</p> : null}
        </div>
      </section>
    </div>
  );
}
