"use client";

import { useState } from "react";
import { MessageCircle, X } from "lucide-react";

const template = `我今天填写的主要症状：
结果是否符合我的感受：
建议是否看得懂：
穴位是否找得到：
哪一步让我困惑：
有没有让我不放心的表述：
我希望增加什么功能：`;

export function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyTemplate() {
    await navigator.clipboard?.writeText(template);
    setCopied(true);
  }

  return (
    <>
      <button className="feedback-fab" type="button" onClick={() => setOpen(true)}>
        <MessageCircle size={18} />
        给我反馈
      </button>
      {open ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="反馈模板">
          <div className="modal-card">
            <button className="modal-close" type="button" onClick={() => setOpen(false)} aria-label="关闭反馈弹窗"><X size={20} /></button>
            <h2>给 Siyu 反馈</h2>
            <p>请把使用感受、截图或问题发给我。你可以复制下面这段模板。</p>
            <pre>{template}</pre>
            <div className="actions">
              <button className="btn primary" type="button" onClick={copyTemplate}>{copied ? "已复制" : "复制反馈模板"}</button>
              <button className="btn" type="button" onClick={() => setOpen(false)}>关闭</button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
