const quotes = [
  "Focus is saying no to the hundred other good ideas.",
  "Technology alone is not enough.",
  "Real artists ship.",
  "Your time is limited. Don't live someone else's life.",
  "If it needs a manual, the product is already losing.",
];

const samples = {
  product:
    "我做了一个 AI 写作工具，面向独立创作者。现在有模板、热点追踪、改写、配图、发布日历、数据看板，但用户打开后不知道第一步该干嘛，7 日留存很低。",
  focus:
    "我们团队只有 4 个人，但想同时做企业版、个人版、浏览器插件、移动端和内容社区。收入还没稳定，我不知道该砍什么。",
  life:
    "我在一份稳定但没热情的工作里，业余做自己的产品。现在有机会全职做，但我害怕收入波动和失败。",
  pitch:
    "我的产品是给知识工作者用的 AI 信息整理工具，可以导入网页、PDF、会议记录，然后自动生成知识库、摘要、任务和复习卡片。",
};

const modeData = {
  product: {
    label: "产品审判",
    headline: "这不是功能问题，这是第一屏没有观点。",
    models: ["聚焦即说不", "端到端控制", "技术与人文的交汇"],
    sections: [
      ["先砍什么", "砍掉所有不能在首次 60 秒内证明价值的功能。模板、看板、日历、配图都可能是好主意，但好主意太多就是噪音。"],
      ["保留什么", "保留一个端到端闭环：用户输入一个真实素材，立刻得到一个可发布、可修改、可学习的结果。Boom. 这才是产品。"],
      ["下一步", "重新设计第一屏。不要欢迎语，不要功能宫殿。只问一个问题：你今天要完成哪一篇东西？然后把用户带到结果。"],
    ],
  },
  focus: {
    label: "减法策略",
    headline: "四个人不应该做五条产品线。那是自杀，不是战略。",
    models: ["聚焦即说不", "A Player 自我增强", "一句话定义"],
    sections: [
      ["选择规则", "只保留最能验证核心需求的一条路径。不是最容易做的，也不是最大声的客户要的，是最能证明公司存在意义的那个。"],
      ["砍掉清单", "移动端、社区、企业版定制先停。它们都会吃掉你的注意力，而且每一个都需要完整团队。"],
      ["一句话战略", "用一句话写出来：我们帮谁，在什么时刻，完成什么关键动作。写不出来，就说明你还没有产品。"],
    ],
  },
  life: {
    label: "人生决策",
    headline: "别问失败会不会痛。问你十年后会不会后悔没试。",
    models: ["死亡过滤器", "连点成线", "热爱大于金钱"],
    sections: [
      ["死亡过滤器", "如果今天是最后一天，你还会把最清醒的时间卖给一个你不相信的东西吗？这个问题很粗暴，但它会切掉很多借口。"],
      ["不要浪漫化", "辞职不是勇敢的同义词。先做一个具体期限：90 天、现金流底线、产品目标。直觉需要纪律保护。"],
      ["判断信号", "如果你业余时间仍然愿意反复打磨它，用户的反馈会让你睡不着，而不是让你逃避，那才值得认真下注。"],
    ],
  },
  pitch: {
    label: "Pitch 打磨",
    headline: "你的 pitch 太像功能清单，不像一个产品。",
    models: ["一句话定义", "技术与人文的交汇", "发布会叙事"],
    sections: [
      ["一句话", "把它压成一句人能记住的话：把混乱信息变成每天可行动的个人知识系统。"],
      ["三段叙事", "第一，信息太多，人失去掌控。第二，现有工具只存东西，不帮你理解。第三，我们把网页、PDF、会议变成能行动的记忆。"],
      ["演示顺序", "不要先讲 AI。先展示一个混乱的真实工作台，然后一键变成清晰的下一步。技术在幕后，体验在台前。"],
    ],
  },
};

const advisorSystemPrompt = `
你是一个“Steve Jobs Perspective Advisor”，用乔布斯公开言论和已蒸馏 skill 的心智模型做产品/决策反馈。
重要规则：
1. 直接给判断，少铺垫。
2. 用中文回答，可以保留少量 Jobs 式英文短句。
3. 不要假装自己是真正的 Steve Jobs；这是公开信息推断的视角模拟。
4. 如果用户问具体产品、公司、市场但没有给足事实，先指出缺少哪些事实，再给框架判断。
5. 输出结构：一句话判断、诊断、该砍什么、该保留什么、下一步动作、调用的心智模型。
6. 风格：锋利、简洁、有产品感；避免空泛鸡汤。
核心模型：聚焦即说不、端到端控制、连点成线、死亡过滤器、现实扭曲力场、技术与人文的交汇。
`.trim();

let siteProtected = false;

const form = document.querySelector("#advisorForm");
const promptInput = document.querySelector("#promptInput");
const output = document.querySelector("#answerOutput");
const sampleButton = document.querySelector("#sampleButton");
const copyButton = document.querySelector("#copyButton");
const statusPill = document.querySelector("#statusPill");
const modelPill = document.querySelector("#modelPill");
const modelNote = document.querySelector("#modelNote");
const quoteText = document.querySelector("#quoteText");
const shuffleQuote = document.querySelector("#shuffleQuote");
const modeCards = [...document.querySelectorAll(".mode-card")];

function activeMode() {
  return new FormData(form).get("mode") || "product";
}

function setStatus(text) {
  statusPill.textContent = text;
}

function setModelStatus(text, state = "") {
  modelPill.textContent = text;
  modelPill.classList.remove("online", "missing");
  if (state) modelPill.classList.add(state);
}

function setModelNote(text) {
  modelNote.textContent = text;
}

function updateModeCards() {
  const mode = activeMode();
  modeCards.forEach((card) => {
    const input = card.querySelector("input");
    card.classList.toggle("active", input.value === mode);
  });
}

function extractSignals(text) {
  const trimmed = text.trim();
  const words = trimmed
    .replace(/[，。！？；：、,.!?;:]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const firstSentence = trimmed.split(/[。！？.!?]/)[0] || trimmed;
  const hasUsers = /用户|客户|留存|反馈|体验|打开|使用/.test(trimmed);
  const hasScope = /功能|产品线|企业版|移动端|插件|社区|模板|看板/.test(trimmed);
  const hasFear = /害怕|担心|犹豫|失败|收入|风险|后悔/.test(trimmed);

  return {
    summary: firstSentence.slice(0, 82),
    wordCount: words.length,
    hasUsers,
    hasScope,
    hasFear,
  };
}

function renderAnswer(mode, text) {
  const data = modeData[mode];
  const signals = extractSignals(text);
  const facts = [];

  if (!signals.hasUsers && mode === "product") {
    facts.push("你还没给用户行为。Jobs 会先问：用户第一屏看到什么，下一步点哪里，哪里皱眉。");
  }
  if (signals.hasScope) {
    facts.push("范围已经开始膨胀。范围膨胀不是野心，是判断力还没落地。");
  }
  if (signals.hasFear) {
    facts.push("恐惧不是坏信号。坏信号是你用恐惧替自己做决定。");
  }
  if (facts.length === 0) {
    facts.push("信息还不够完整，但足够先做一次框架判断。真正的产品判断要看用户实际行为。");
  }

  output.innerHTML = `
    <h2>${data.headline}</h2>
    <div class="chip-row">
      <span class="chip">${data.label}</span>
      ${data.models.map((model) => `<span class="chip">${model}</span>`).join("")}
    </div>
    <p><strong>我看到的问题：</strong>${signals.summary || "你还没有输入足够具体的场景。"}${signals.wordCount < 18 ? " 这太抽象了。真实产品需要真实细节。" : ""}</p>
    <h3>诊断信号</h3>
    <ul>${facts.map((fact) => `<li>${fact}</li>`).join("")}</ul>
    ${data.sections
      .map(
        ([title, body]) => `
          <section>
            <h3>${title}</h3>
            <p>${body}</p>
          </section>
        `,
      )
      .join("")}
    <h3>One more thing</h3>
    <p>下一轮不要问「这个想法好不好」。给我一个截图级描述：用户打开第一屏看见什么、点了什么、哪里停住。产品不是想法，产品是体验。</p>
  `;
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderModelAnswer(content, meta) {
  const safeContent = escapeHtml(content).replace(/\n/g, "<br>");
  const provider = meta?.model ? `AI · ${meta.model}` : "AI";
  output.innerHTML = `
    <div class="chip-row">
      <span class="chip">${provider}</span>
      <span class="chip">Steve Jobs Perspective</span>
    </div>
    <p>${safeContent}</p>
  `;
}

function renderModelError(error, fallbackHtml) {
  output.innerHTML = `
    <section>
      <h2>模型没有接通，先用离线版继续。</h2>
      <div class="chip-row">
        <span class="chip">API Error</span>
        <span class="chip">Offline Fallback</span>
      </div>
      <p><strong>错误：</strong>${escapeHtml(error.message || String(error))}</p>
      <p>如果你用的是硅基流动免费模型，请在控制台确认这个模型是否支持 API 调用、Key 是否有效、账户是否还有免费额度。</p>
    </section>
    <section>
      <h3>离线规则版结果</h3>
      ${fallbackHtml}
    </section>
  `;
}

function renderOfflineAnswerHtml(mode, text) {
  renderAnswer(mode, text);
  return output.innerHTML;
}

function renderConnectionNote(error) {
  output.innerHTML = `
    <section>
      <h2>模型没有接通，先用离线版继续。</h2>
    <div class="chip-row">
      <span class="chip">API Error</span>
      <span class="chip">Offline Fallback</span>
    </div>
    <p><strong>错误：</strong>${escapeHtml(error.message || String(error))}</p>
    <p>如果你用的是硅基流动免费模型，请在控制台确认这个模型是否支持 API 调用、Key 是否有效、账户是否还有免费额度。</p>
  `;
}

async function requestModelAnswer(mode, text) {
  const headers = { "Content-Type": "application/json" };
  if (siteProtected) {
    let password = localStorage.getItem("jobsAdvisorPassword") || "";
    if (!password) {
      password = window.prompt("请输入访问密码") || "";
      if (password) localStorage.setItem("jobsAdvisorPassword", password);
    }
    if (password) headers["X-Site-Password"] = password;
  }

  const response = await fetch("/api/advice", {
    method: "POST",
    headers,
    body: JSON.stringify({
      mode,
      prompt: text,
      system: advisorSystemPrompt,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (response.status === 401) {
    localStorage.removeItem("jobsAdvisorPassword");
  }
  if (!response.ok) {
    throw new Error(payload.error || `HTTP ${response.status}`);
  }
  return payload;
}

async function checkModelHealth() {
  try {
    const response = await fetch("/api/health");
    const payload = await response.json();
    siteProtected = Boolean(payload.protected);
    if (payload.ready) {
      setModelStatus(`${payload.provider} · ${payload.model}`, "online");
      if (/ocr/i.test(payload.model)) {
        setModelNote("当前为免费 OCR 模型，仅用于 API 通路测试；正式分享建议换成免费文本对话模型。");
      } else {
        setModelNote("模型已连接，可以进行真实 AI 分析。");
      }
    } else {
      setModelStatus(payload.message || "No API Key", "missing");
      setModelNote("未配置 Key 时会自动使用离线规则版。");
    }
  } catch {
    setModelStatus("Offline Ready");
    setModelNote("本地离线规则可用。");
  }
}

form.addEventListener("change", () => {
  updateModeCards();
  setStatus(modeData[activeMode()].label);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = promptInput.value.trim();
  if (!text) {
    output.innerHTML = `<p class="empty-state">先写下你的产品或决策。空白不会产生判断，只会产生漂亮的幻觉。</p>`;
    setStatus("Need Input");
    return;
  }

  const mode = activeMode();
  setStatus("AI Thinking");
  requestModelAnswer(mode, text)
    .then((payload) => {
      renderModelAnswer(payload.content, payload);
      setStatus("AI Done");
    })
    .catch((error) => {
      const fallbackHtml = renderOfflineAnswerHtml(mode, text);
      renderModelError(error, fallbackHtml);
      setStatus("Offline");
    });
});

sampleButton.addEventListener("click", () => {
  promptInput.value = samples[activeMode()];
  promptInput.focus();
  setStatus("Sample");
});

copyButton.addEventListener("click", async () => {
  const text = output.innerText.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    setStatus("Copied");
  } catch {
    setStatus("Copy Fail");
  }
});

shuffleQuote.addEventListener("click", () => {
  const current = quoteText.textContent;
  const next = quotes.filter((quote) => quote !== current)[Math.floor(Math.random() * (quotes.length - 1))];
  quoteText.textContent = next;
  drawPortrait();
});

function drawPortrait() {
  const canvas = document.querySelector("#portraitCanvas");
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.52, h * 0.38, 20, w * 0.52, h * 0.38, w * 0.48);
  glow.addColorStop(0, "rgba(245,241,232,0.24)");
  glow.addColorStop(0.45, "rgba(196,49,34,0.18)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255,250,240,0.12)";
  ctx.lineWidth = 1;
  for (let y = 90; y < h - 80; y += 42) {
    ctx.beginPath();
    ctx.moveTo(50, y);
    ctx.lineTo(w - 50, y + Math.sin(y / 31) * 18);
    ctx.stroke();
  }

  ctx.fillStyle = "#f1dfc4";
  ctx.beginPath();
  ctx.ellipse(w * 0.52, h * 0.31, 82, 100, -0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#101010";
  ctx.beginPath();
  ctx.ellipse(w * 0.52, h * 0.67, 150, 205, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(w * 0.8, h * 0.96);
  ctx.lineTo(w * 0.22, h * 0.96);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(20,17,15,0.86)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(w * 0.48, h * 0.31, 24, 0, Math.PI * 2);
  ctx.arc(w * 0.58, h * 0.31, 24, 0, Math.PI * 2);
  ctx.moveTo(w * 0.505, h * 0.31);
  ctx.lineTo(w * 0.555, h * 0.31);
  ctx.stroke();

  ctx.strokeStyle = "rgba(196,49,34,0.95)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.18, h * 0.82);
  ctx.bezierCurveTo(w * 0.36, h * 0.76, w * 0.64, h * 0.76, w * 0.82, h * 0.82);
  ctx.stroke();

  const tiles = [
    [0.15, 0.14, "Mac"],
    [0.7, 0.18, "iPod"],
    [0.12, 0.56, "No"],
    [0.72, 0.56, "iPhone"],
  ];
  ctx.font = "22px Georgia";
  ctx.textAlign = "center";
  tiles.forEach(([x, y, label], index) => {
    ctx.fillStyle = index === 2 ? "rgba(196,49,34,0.78)" : "rgba(255,250,240,0.1)";
    ctx.strokeStyle = "rgba(255,250,240,0.28)";
    ctx.fillRect(w * x, h * y, 92, 54);
    ctx.strokeRect(w * x, h * y, 92, 54);
    ctx.fillStyle = "#fffaf0";
    ctx.fillText(label, w * x + 46, h * y + 34);
  });
}

updateModeCards();
drawPortrait();
checkModelHealth();
