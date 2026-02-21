/**
 * Translate API for Cloudflare Workers AI
 * Renovated version
 */

export default {
  async fetch(request, env) {
    const { method } = request;
    const url = new URL(request.url);

    // 允许跨域
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    let params = {};

    // 处理参数获取
    if (method === "GET") {
      params = {
        text: url.searchParams.get("text"),
        source_lang: url.searchParams.get("source_language") || url.searchParams.get("source_lang"),
        target_lang: url.searchParams.get("target_language") || url.searchParams.get("target_lang"),
        secret: url.searchParams.get("secret"),
        model: url.searchParams.get("model")
      };
    } else if (method === "POST") {
      try {
        const body = await request.json();
        params = {
          text: body.text,
          source_lang: body.source_language || body.source_lang,
          target_lang: body.target_language || body.target_lang,
          secret: body.secret,
          model: body.model
        };
      } catch (e) {
        return Response.json({ code: 400, msg: "Invalid JSON body" }, { status: 400, headers: corsHeaders });
      }
    }

    // 备选从 Header 获取密钥
    const authHeader = request.headers.get("Authorization");
    const secret = params.secret || (authHeader ? authHeader.replace("Bearer ", "") : null);
    const secretPass = env.SECRET_PASS || "123456";

    // 验证密钥
    if (secret !== secretPass) {
      return Response.json(
        { code: 401, msg: "Unauthorized: Invalid or missing secret" },
        { status: 401, headers: corsHeaders }
      );
    }

    // 验证必填参数
    if (!params.text || !params.target_lang) {
      return Response.json(
        { code: 400, msg: "Missing required parameters: text and target_language are required" },
        { status: 400, headers: corsHeaders }
      );
    }

    try {
      const model = params.model || env.DEFAULT_MODEL || "@cf/meta/m2m100-1.2b";
      
      // 构建 AI 输入
      const inputs = {
        text: params.text,
        target_lang: params.target_lang.substring(0, 2),
      };
      
      if (params.source_lang) {
        inputs.source_lang = params.source_lang.substring(0, 2);
      }

      // 执行翻译
      const response = await env.AI.run(model, inputs);

      if (!response || !response.translated_text) {
        throw new Error("Empty response from AI model");
      }

      return Response.json(
        {
          code: 0,
          msg: "ok",
          data: {
            translated_text: response.translated_text,
            source_lang: params.source_lang,
            target_lang: params.target_lang,
            model: model
          }
        },
        { headers: corsHeaders }
      );
    } catch (error) {
      return Response.json(
        { code: 500, msg: "Internal Server Error", error: error.message },
        { status: 500, headers: corsHeaders }
      );
    }
  },
};
