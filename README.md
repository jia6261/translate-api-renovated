# Cloudflare Workers Translate API (Renovated)

这是一个基于 Cloudflare Workers AI 的轻量级翻译 API。它允许你通过简单的 HTTP 请求调用强大的 AI 模型（如 `m2m100-1.2b`）进行多语言翻译。

## ✨ 翻新版特性
- **支持多种请求方式**：同时支持 `GET` 和 `POST` (JSON Body) 请求。
- **现代化部署**：集成 `wrangler` 配置文件，支持命令行一键部署。
- **安全性提升**：支持通过环境变量（Secret）管理密钥，支持 `Authorization` Header。
- **跨域支持**：内置 CORS 响应头，方便在前端应用中直接调用。
- **模型可配置**：支持在请求中动态指定不同的 Cloudflare AI 翻译模型。

## 🚀 快速部署

### 1. 准备工作
确保你已经安装了 [Node.js](https://nodejs.org/) 和 `npm`。

### 2. 安装 Wrangler
```bash
npm install -g wrangler
```

### 3. 登录 Cloudflare
```bash
wrangler login
```

### 4. 部署
克隆本项目后，在项目根目录运行：
```bash
wrangler deploy
```

### 5. 设置密钥（可选但强烈建议）
为了安全，建议将访问密钥设置为 Cloudflare Secret：
```bash
wrangler secret put SECRET_PASS
```

## 📖 API 使用指南

### 认证方式
你可以通过以下两种方式之一进行认证：
1. **Query 参数**: `?secret=你的密钥`
2. **Authorization Header**: `Authorization: Bearer 你的密钥`

### 1. GET 请求
适用于短文本翻译。

**请求示例**:
```bash
curl "https://your-worker.workers.dev/?text=Hello&target_lang=zh&secret=123456"
```

### 2. POST 请求
适用于长文本或需要更多配置的翻译。

**请求示例**:
```bash
curl -X POST https://your-worker.workers.dev/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer 123456" \
  -d '{
    "text": "Hello, how are you today?",
    "source_lang": "en",
    "target_lang": "zh",
    "model": "@cf/meta/m2m100-1.2b"
  }'
```

### 响应格式
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "translated_text": "你好，你今天好吗？",
    "source_lang": "en",
    "target_lang": "zh",
    "model": "@cf/meta/m2m100-1.2b"
  }
}
```

## 🛠 配置参数

| 参数 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `text` | String | 是 | 待翻译的文本 |
| `target_lang` | String | 是 | 目标语言代码 (如: `zh`, `en`, `ja`) |
| `source_lang` | String | 否 | 源语言代码。如果不提供，AI 将尝试自动检测 |
| `secret` | String | 否 | 访问密钥（也可通过 Header 传递） |
| `model` | String | 否 | 指定使用的 AI 模型，默认为 `@cf/meta/m2m100-1.2b` |

## 📄 开源协议
本项目采用 [MIT License](LICENSE) 协议。
