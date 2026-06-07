const { authorize, buildMessages, providerConfig } = require("./_shared");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const config = providerConfig();

  if (!authorize(req, config)) {
    res.status(401).json({ error: "访问密码不正确。" });
    return;
  }

  if (!config.apiKey) {
    res.status(503).json({ error: "没有设置 JOBS_LLM_API_KEY，已自动回退到离线规则版。" });
    return;
  }

  try {
    const payload = req.body || {};
    if (!payload.prompt || !payload.system) {
      res.status(400).json({ error: "缺少 prompt 或 system。" });
      return;
    }

    const upstream = await fetch(`${config.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        messages: buildMessages(payload),
        temperature: 0.72,
        max_tokens: 700,
      }),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      res.status(upstream.status).json({
        error: data.error?.message || data.message || "模型服务调用失败。",
      });
      return;
    }

    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      res.status(502).json({ error: "模型返回为空。" });
      return;
    }

    res.status(200).json({
      content,
      model: config.model,
    });
  } catch (error) {
    res.status(500).json({ error: error.message || "服务端代理出错。" });
  }
};
