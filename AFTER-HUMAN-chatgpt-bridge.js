/* AFTER HUMAN — ChatGPT Manual Bridge
   No API key, server, or paid API required.
   Add this script immediately before </body> in index.html.
*/
(() => {
  "use strict";

  const chat = document.getElementById("chat");
  if (!chat) return;

  const style = document.createElement("style");
  style.textContent = `
    .ah-ai-bridge{margin:14px 0;padding:14px;border:1px solid var(--line,#393252);border-radius:14px;background:var(--p,#171629);color:var(--txt,#f4f0ff)}
    .ah-ai-bridge h3{margin:0 0 8px;font-size:14px}
    .ah-ai-bridge p,.ah-ai-bridge .hint{font-size:12px;line-height:1.6;color:var(--muted,#aaa3c3)}
    .ah-ai-bridge textarea{display:block;width:100%;min-height:150px;margin:8px 0;padding:11px;border:1px solid var(--line,#393252);border-radius:10px;background:#100f1d;color:var(--txt,#f4f0ff);font:13px/1.55 system-ui;resize:vertical}
    .ah-ai-bridge textarea.reply{min-height:120px}
    .ah-ai-bridge .actions{display:flex;gap:8px;flex-wrap:wrap}
    .ah-ai-bridge button{padding:10px 13px;border:1px solid var(--line,#393252);border-radius:10px;background:var(--p2,#211d36);color:var(--txt,#f4f0ff);font:inherit}
  `;
  document.head.appendChild(style);

  const panel = document.createElement("section");
  panel.className = "ah-ai-bridge";
  panel.innerHTML = `
    <h3>CHATGPT LINK · 수동 대화 브리지</h3>
    <p>현재 게임 상황과 최근 대화를 ChatGPT에 전달하고, 답변을 다시 게임의 CHAT 기록에 저장할 수 있어. API 키나 별도 결제는 필요하지 않아.</p>
    <div class="actions"><button type="button" id="ahCopyPrompt">① 현재 상황 복사</button></div>
    <label class="hint" for="ahPrompt">ChatGPT에 붙여넣을 메시지</label>
    <textarea id="ahPrompt" readonly placeholder="현재 상황 복사 버튼을 눌러 줘."></textarea>
    <p class="hint">복사한 내용을 이 ChatGPT 대화창에 붙여넣고 시뮬레이션을 이어가 줘.</p>
    <label class="hint" for="ahReply">ChatGPT가 작성한 장면 / NPC 답변</label>
    <textarea class="reply" id="ahReply" placeholder="ChatGPT 답변을 복사해서 여기에 붙여넣어 줘."></textarea>
    <div class="actions"><button type="button" id="ahSaveReply">② 답변을 게임 기록에 저장</button></div>
    <p class="hint">답변은 CHAT 기록에 저장돼. 자동 동기화가 아니라 복사·붙여넣기 방식이야.</p>
  `;

  const messages = chat.querySelector("#messages");
  if (messages && messages.nextSibling) {
    chat.insertBefore(panel, messages.nextSibling);
  } else {
    chat.appendChild(panel);
  }

  const getGameState = () => {
    try {
      // These names are declared by the main AFTER HUMAN script before this file is loaded.
      return state;
    } catch (_) {
      return null;
    }
  };

  const buildPrompt = () => {
    const s = getGameState();
    if (!s) throw new Error("게임 상태를 읽을 수 없어. 스크립트 삽입 위치를 확인해 줘.");
    const recent = (Array.isArray(s.messages) ? s.messages : []).slice(-12).map(m => ({
      time: m.time, from: m.from, text: m.text
    }));
    const context = {
      date: s.date,
      time: s.time,
      location: s.location,
      scene: s.scene,
      player: "Kiriya Rei (KIYA / 無影)",
      status: s.status,
      relationships: "Rei and Yujin are lovers but publicly present as roommates. HANA knows; RAN suspects; THEO does not know.",
      recentMessages: recent,
      inventory: s.inventory,
      notes: s.notes
    };
    return [
      "AFTER HUMAN — 채팅 기반 사이버펑크 생활 시뮬레이션을 이어서 진행해 줘.",
      "너는 게임의 서술자이자 NPC 연기자야. 아래 저장된 사실을 정전(canon)으로 취급하고, 임의로 인물 관계·과거·능력·돈·아이템·시간을 바꾸지 마.",
      "레이의 대사나 행동을 플레이어 대신 결정하지 말고, NPC의 반응과 주변 상황을 자연스럽게 묘사해.",
      "한국어로 진행하고 각 인물의 기존 말투와 호칭을 지켜.",
      "시간 경과, 지출, 이체, 아이템 획득 등 게임 상태 변경은 임의로 확정하지 말고 서술 또는 제안으로만 표현해. 실제 수치 변경은 게임에서 별도로 처리해.",
      "중요한 선택이 필요한 경우에만 선택지를 제시하고 직접 입력도 허용해. 평범한 일상 행동에는 불필요한 선택 메뉴를 만들지 마.",
      "",
      "[현재 게임 상태]",
      JSON.stringify(context, null, 2),
      "",
      "위 상황 바로 다음 장면부터 이어서 진행해 줘. 마지막에는 레이가 자연스럽게 반응할 수 있는 대화나 상황을 남겨 줘."
    ].join("\n");
  };

  const copyButton = panel.querySelector("#ahCopyPrompt");
  const promptField = panel.querySelector("#ahPrompt");
  copyButton.addEventListener("click", async () => {
    try {
      promptField.value = buildPrompt();
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(promptField.value);
      } else {
        promptField.focus();
        promptField.select();
        if (!document.execCommand("copy")) throw new Error("clipboard");
      }
      copyButton.textContent = "복사 완료 · ChatGPT에 붙여넣기";
    } catch (error) {
      promptField.focus();
      promptField.select();
      copyButton.textContent = "메시지를 선택했어 · 복사해 줘";
      if (!promptField.value) alert(error.message || "현재 상황을 만들지 못했어.");
    }
  });

  panel.querySelector("#ahSaveReply").addEventListener("click", () => {
    const field = panel.querySelector("#ahReply");
    const reply = field.value.trim();
    if (!reply) {
      alert("먼저 ChatGPT 답변을 붙여넣어 줘.");
      return;
    }
    const s = getGameState();
    if (!s || typeof save !== "function" || typeof render !== "function") {
      alert("게임 저장 기능을 찾지 못했어. 스크립트 삽입 위치를 확인해 줘.");
      return;
    }
    const previous = JSON.parse(JSON.stringify(s));
    s.messages = Array.isArray(s.messages) ? s.messages : [];
    const stamp = `${s.date.replaceAll("-", ".")} · ${s.time}`;
    s.messages.push({ time: stamp, from: "CHATGPT · SCENE", text: reply });
    s.messages = s.messages.slice(-100);
    if (!save()) {
      Object.keys(s).forEach(k => delete s[k]);
      Object.assign(s, previous);
      alert("저장에 실패했어. JSON으로 백업한 뒤 다시 시도해 줘.");
      return;
    }
    field.value = "";
    render();
    panel.querySelector("#ahSaveReply").textContent = "저장 완료";
  });
})();
