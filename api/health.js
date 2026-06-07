const { providerConfig } = require("./_shared");

module.exports = async function handler(req, res) {
  const config = providerConfig();

  res.status(200).json({
    ready: Boolean(config.apiKey),
    provider: config.name,
    model: config.model,
    baseUrl: config.baseUrl,
    protected: Boolean(config.sitePassword),
    message: config.apiKey ? "模型已配置" : "未设置 API Key，当前会回退离线版",
  });
};
