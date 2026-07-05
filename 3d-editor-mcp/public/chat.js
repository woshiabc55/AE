// chat.js — 对话面板交互
// 用户输入自然语言 -> 通过 WebSocket 发给后端 -> 后端解析并建模 -> 返回回复

const chatBody = document.getElementById("chatBody");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");

// 自动撑高输入框
chatInput.addEventListener("input", () => {
  chatInput.style.height = "auto";
  chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + "px";
});

// 发送
function send() {
  const text = chatInput.value.trim();
  if (!text) return;
  addMessage("user", text);
  chatInput.value = "";
  chatInput.style.height = "auto";

  // 显示「思考中」
  const typing = addTyping();

  const ok = window.FORGE.sendCommand(text);
  if (!ok) {
    typing.remove();
    addMessage("error", "未连接到服务器，请稍后重试。");
    return;
  }

  // 等待后端 command_result 事件
  const onResult = (e) => {
    window.removeEventListener("command_result", onResult);
    typing.remove();
    const { ok: success, reply } = e.detail;
    addMessage(success ? "assistant" : "error", reply);
  };
  window.addEventListener("command_result", onResult);

  // 超时保护
  setTimeout(() => {
    window.removeEventListener("command_result", onResult);
    if (typing.isConnected) {
      typing.remove();
      addMessage("assistant", "（指令执行超时，请重试）");
    }
  }, 8000);
}

sendBtn.addEventListener("click", send);
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    send();
  }
});

// 建议词点击
chatBody.addEventListener("click", (e) => {
  if (e.target.classList.contains("chip")) {
    chatInput.value = e.target.textContent;
    chatInput.focus();
    chatInput.dispatchEvent(new Event("input"));
  }
});

// 添加消息气泡
function addMessage(role, text) {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  const avatar = role === "user" ? "你" : role === "error" ? "!" : "AI";
  div.innerHTML = `
    <div class="msg-avatar">${avatar}</div>
    <div class="msg-bubble">${escapeHtml(text)}</div>
  `;
  chatBody.appendChild(div);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function addTyping() {
  const div = document.createElement("div");
  div.className = "msg assistant";
  div.innerHTML = `
    <div class="msg-avatar">AI</div>
    <div class="msg-bubble">
      <div class="typing-dots"><span></span><span></span><span></span></div>
    </div>
  `;
  chatBody.appendChild(div);
  chatBody.scrollTop = chatBody.scrollHeight;
  return div;
}

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// 把建议词中的 × 替换为可读的 x（输入框用）
chatInput.addEventListener("input", () => {});
