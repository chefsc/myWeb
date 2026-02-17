//这段代码是工具方法集合（格式化消息、处理响应），用对象直接装这些方法，能直接调用（比如 messageHandler.formatMessage()），不用多一步执行；
export const messageHandler = {
  //用途：统一创建消息对象，确保数据结构一致。
  // 发送用户消息：messageHandler.formatMessage('user', '你好') → 生成用户消息对象；
  // 初始化 AI 空消息：messageHandler.formatMessage('assistant', '') → 先占位置，等 AI 回复后再更新内容。
  formatMessage(role, content, reasoning_content = "", files = []) {
    //content和reasoning_content = '' 为什么不一样呀
    //总结：content 是 “必须有” 的消息主体，reasoning_content 是 “可有可无” 的补充信息，所以一个不加默认值（强制传）、一个加默认值（可省略）。
    return {
      id: Date.now(), // 消息唯一ID（时间戳，避免重复）
      role, // 角色：user（用户）/assistant（AI助手）
      content, // 消息正文（用户输入/AI回复）
      reasoning_content, // 可选：AI思考过程（比如“深度思考”内容）
      files, // 可选：消息附带的文件/图片
      completion_tokens: 0, // 初始值：AI回复消耗的Token数
      speed: 0, // 初始值：AI回复速度（Token/秒）
      loading: false, // 初始值：加载状态（AI回复中为true）
    };
  },
  async handleStreamResponse(response, updateCallback) {
    // 1. 准备“抄字工具”
    // response.body 是AI发过来的“二进制数据流”（像看不懂的乱码）
    // getReader() = 拿一个“读码器”，专门读这个乱码
    const reader = response.body.getReader();
    // TextDecoder() = 拿一个“翻译器”，把乱码转成能看懂的中文/英文
    const decoder = new TextDecoder();

    // 2. 准备“草稿纸”和“计时器”
    // accumulatedContent = 草稿纸1，用来累计AI打的字（比如先记“你”，再记“好”，变成“你好”）
    let accumulatedContent = "";
    // accumulatedReasoning = 草稿纸2，累计AI的思考过程（可选）
    let accumulatedReasoning = "";
    // startTime = 计时器，记录AI开始打字的时间（最后算“打字速度”）
    let startTime = Date.now();

    // 3. 开始“盯着打字员抄字”（循环，直到打完）
    while (true) {
      // reader.read() = 问打字员“你打了新字吗？”（异步操作，等打字员回复）
      // done = 打字员是否打完了（true=打完，false=还在打）
      // value = 打字员刚打的“乱码片段”（二进制）
      const { done, value } = await reader.read();

      // 如果打完了，就停止抄字
      if (done) break;

      // 4. 把“乱码片段”翻译成文字
      // decoder.decode(value) = 翻译器把乱码转成能看懂的文字片段（比如“你”）
      const chunk = decoder.decode(value);
      // 把翻译后的文字按行拆分（AI发的内容每行是一个“字/词”，过滤空行）
      const lines = chunk.split("\n").filter((line) => line.trim() !== "");

      // 5. 逐行抄字（处理每一个刚打的字）
      for (const line of lines) {
        // 跳过“打完了”的结束标识（AI最后会发一行“data: [DONE]”表示收工）
        if (line === "data: [DONE]") continue;

        // 只处理AI发的“有效文字行”（AI的格式约定：有效内容都以“data: ”开头）
        if (line.startsWith("data: ")) {
          // 去掉“data: ”前缀，剩下的是JSON字符串（比如 {"choices":[{"delta":{"content":"你"}}]}）
          const data = JSON.parse(line.slice(5));

          // 取出AI刚打的“单个字/词”（delta.content = 增量内容，就是刚打的那一个字）
          // 比如第一次是“你”，第二次是“好”，第三次是“！”
          const content = data.choices[0].delta.content || "";
          // 同理，取出刚打的思考过程（可选）
          const reasoning = data.choices[0].delta.reasoning_content || "";

          // 6. 把刚抄的字贴到草稿纸上（累加）
          accumulatedContent += content; // 草稿纸1：“你” → “你好” → “你好！”
          accumulatedReasoning += reasoning; // 草稿纸2同理

          // 7. 把草稿纸上的最新内容，实时贴到页面上（调用回调函数）
          // updateCallback = 前端的“贴字动作”，把累计的内容显示到聊天框
          updateCallback(
            accumulatedContent, // 最新的完整回复（比如“你好！”）
            accumulatedReasoning, // 最新的思考过程
            data.usage?.completion_tokens || 0, // AI打这些字用了多少Token（计费用）
            // 计算打字速度：总字数 / 耗时（秒），保留2位小数
            (
              (data.usage?.completion_tokens || 0) /
              ((Date.now() - startTime) / 1000)
            ).toFixed(2)
          );
        }
      }
    }
  },
  // 处理非流式响应   处理 AI 非流式响应（一次性回复）
  handleNormalResponse(response, updateCallback) {
    updateCallback(
      response.choices[0].message.content,
      response.choices[0].message.reasoning_content || "",
      response.usage.completion_tokens,
      response.speed
    );
  },
// handleResponse：统一响应处理入口//
//作用：对外提供统一调用入口，不用关心是流式还是非流式，传对应参数就行；
  async handleResponse(response, isStream, updateCallback) {
  if (isStream) {
    await this.handleStreamResponse(response, updateCallback) // 流式
  } else {
    this.handleNormalResponse(response, updateCallback) // 非流式
  }
}
};
