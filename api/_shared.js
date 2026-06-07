function providerConfig() {
  return {
    apiKey: process.env.JOBS_LLM_API_KEY,
    sitePassword: process.env.JOBS_SITE_PASSWORD || "",
    name: process.env.JOBS_LLM_PROVIDER || "SiliconFlow",
    baseUrl: process.env.JOBS_LLM_BASE_URL || "https://api.siliconflow.cn/v1",
    model: process.env.JOBS_LLM_MODEL || "deepseek-ai/DeepSeek-V4-Pro",
  };
}

function buildMessages(payload) {
  const modeLabels = {
    product: "产品审判",
    focus: "减法策略",
    life: "人生决策",
    pitch: "Pitch 打磨",
  };

  return [
    {
      role: "system",
      content: payload.system,
    },
    {
      role: "user",
      content: `分析模式：${modeLabels[payload.mode] || "产品审判"}\n\n用户输入：\n${payload.prompt}`,
    },
  ];
}

function authorize(req, config) {
  if (!config.sitePassword) return true;
  const provided = req.headers["x-site-password"];
  return provided === config.sitePassword;
}

module.exports = {
  authorize,
  buildMessages,
  providerConfig,
};
