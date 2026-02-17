import { useSettingStore } from "@/stores/setting"; //引入项目中管理 AI 配置的 Pinia 状态仓库（settingStore），用于获取用户配置的 API Key、模型参数、流式开关等；

// 2. 定义API请求的基础域名
const API_BASE_URL = "https://api.siliconflow.cn/v1";

// 3. 定义并导出异步的对话补全请求函数，入参是消息数组
export const createChatCompletion = async (messages) => {
  const settingStore = useSettingStore();
  // 5. 构造API请求的请求体（payload）
  const payload = {
    model: settingStore.settings.model, // 大模型名称（如deepseek-ai/DeepSeek-R1）
    messages, // 对话消息数组（用户/助手的历史消息）
    stream: settingStore.settings.stream, // 是否开启流式响应（true=逐字返回，false=一次性返回）
    max_tokens: settingStore.settings.maxTokens, // 模型生成的最大Token数（控制回复长度）
    temperature: settingStore.settings.temperature, // 随机性（0-1，值越大回复越发散）
    top_p: settingStore.settings.topP, // 采样阈值（与temperature二选一，控制回复多样性）
    top_k: settingStore.settings.topK, // 采样候选数（仅部分模型支持，如DeepSeek）
  };

  // 6. 构造fetch请求的配置项
  const options = {
    method: "POST", // POST请求（Chat Completion接口要求）
    headers: {
      // 7. 授权头：Bearer + API Key（SiliconFlow的鉴权方式）
      Authorization: `Bearer ${settingStore.settings.apiKey}`,
      // 8. 指定请求体为JSON格式
      "Content-Type": "application/json",
    },
    // 9. 将payload转为JSON字符串（HTTP请求体仅支持字符串）
    body: JSON.stringify(payload),
  };

  try {
    const startTime = Date.now(); // 记录开始时间
    const response = await fetch(`${API_BASE_URL}/chat/completions`, options);
    // 12. 检查响应状态（非2xx则抛出错误）
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);//主动抛出 HTTP 错误（如 401=API Key 错误、403 = 权限不足、500 = 服务端错误），交由外层 catch 处理。
    }
    // 13. 判断是否开启流式响应
    if (settingStore.settings.stream) {
      // 14. 流式响应：直接返回Response对象（供前端逐行读取数据流）
      return response; // 直接返回响应对象以支持流式读取
    } else {
      // 15. 非流式响应：解析JSON响应体
      const data = await response.json()
      // 16. 计算请求耗时（秒）：当前时间 - 开始时间，转秒级
      const duration = (Date.now() - startTime) / 1000 
      // 17. 计算回复速度（tokens/秒）：完成的Token数 / 耗时，保留2位小数
      data.speed = (data.usage.completion_tokens / duration).toFixed(2)
      // 18. 返回增强后的响应数据（含速度字段）
      console.log("Chat API Response:", data);
      return data
    }
  } catch (error) {
    console.error("Chat API Error:", error);
    throw error;
  }
};
