# 部署说明

这个目录是干净部署包，不包含你的本地 API Key。

## 推荐：Vercel

1. 新建一个 GitHub 仓库。
2. 把本目录 `jobs-advisor-web-deploy` 里的所有文件上传到仓库。
3. 打开 Vercel，选择 `Add New Project`，导入这个仓库。
4. 在 Vercel Project Settings → Environment Variables 添加：

```text
JOBS_LLM_PROVIDER=SiliconFlow
JOBS_LLM_BASE_URL=https://api.siliconflow.cn/v1
JOBS_LLM_MODEL=deepseek-ai/DeepSeek-V4-Pro
JOBS_LLM_API_KEY=你的硅基流动APIKey
JOBS_SITE_PASSWORD=你给朋友的访问密码
```

5. 点击 Deploy。

## 费用控制

- 只有朋友提交问题并成功调用模型时才会消耗硅基流动额度。
- `JOBS_SITE_PASSWORD` 建议一定设置，避免链接被转发后产生不可控调用。
- 想临时关闭：在 Vercel 暂停/删除项目，或删除 `JOBS_LLM_API_KEY` 环境变量后重新部署。

## 更换模型

在 Vercel 环境变量里改：

```text
JOBS_LLM_MODEL=deepseek-ai/DeepSeek-V4-Pro
```

改完后重新部署即可。
