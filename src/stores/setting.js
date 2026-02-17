import { defineStore } from "pinia";
import { ref } from "vue";

export const useSettingStore  = defineStore(
  "llm-setting",
  () => {
    // 组合式 API 的 setup 函数
    const settings = ref({
      model: "deepseek-ai/DeepSeek-R1", // 默认模型
      apiKey: "sk-dpfyqsocfhoeuodmlpgqworgpgovexcyjhginaxuswbssein", // API 密钥（我自己的）
      stream: true,
      maxTokens: 4096,
      temperature: 0.7,
      topP: 0.7,
      topK: 50,
    });
    return { settings };
  },
  {
    // persist: true 会将配置数据保存到 localStorage，页面刷新后配置不丢失（需配合 Pinia 持久化插件，如 pinia-plugin-persistedstate）。
    persist: true, //开启本地存储(通过 Pinia 插件保存到本地存储）
  }
);

export const modelOptions = [
  {
    label: "DeepSeek-R1",
    value: "deepseek-ai/DeepSeek-R1",
    maxTokens: 16384,
  },
  {
    label: "DeepSeek-V3",
    value: "deepseek-ai/DeepSeek-V3",
    maxTokens: 4096,
  },
  {
    label: "DeepSeek-V2.5",
    value: "deepseek-ai/DeepSeek-V2.5",
    maxTokens: 4096,
  },
  {
    label: "Qwen2.5-72B-Instruct-128K",
    value: "Qwen/Qwen2.5-72B-Instruct-128K",
    maxTokens: 4096,
  },
  {
    label: "QwQ-32B-Preview",
    value: "Qwen/QwQ-32B-Preview",
    maxTokens: 8192,
  },
  {
    label: "glm-4-9b-chat",
    value: "THUDM/glm-4-9b-chat",
    maxTokens: 4096,
  },
  {
    label: "glm-4-9b-chat(Pro)",
    value: "Pro/THUDM/glm-4-9b-chat",
    maxTokens: 4096,
  },
];
