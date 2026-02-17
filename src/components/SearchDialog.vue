<template>
  <div class="search-dialog">
    <div class="search-header">
      <div class="search-input">
        <!-- 回车发送：prevent阻止默认换行 -->
        <input type="text" placeholder="提问" v-model="searchText" autofocus @keydown.enter.prevent="handleSend" />
        <button class="action-btn" @click="handleSend" :disabled="isLoading">
          <img src="@/assets/photo/回车.png" alt="enter">
        </button>
      </div>
    </div>

    <!-- 2. 对话内容区域 -->
    <div class="dialog-content" ref="messagesContainer">
      <!-- 初始状态：显示欢迎语和建议 -->
      <template v-if="messages.length === 0">
        <div class="initial-message">
          {{ aiMessage }}
        </div>
        <!-- 建议提示词 -->
        <div class="suggested-prompts">
          <div class="prompt-title">建议提示词</div>
          <div class="prompt-list">
            <button class="prompt-item" v-for="item in suggestedPrompts" :key="item" @click="searchText = item"> {{ item
            }}
            </button>
          </div>
        </div>
      </template>

      <template v-else>
        <ChatMessage v-for="(message, index) in messages" :key="message.id" :message="message"
          :is-last-assistant-message="index === messages.length - 1 && message.role === 'assistant'"
          @regenerate="handleRegenerate" />
      </template>
    </div>
  </div>
</template>
<!-- 有消息时：显示对话列表 -->
<!-- :key="必须是基础类型值（字符串 / 数字）"// -->

<script setup>
import { nextTick, ref, watch } from 'vue'
import ChatMessage from './ChatMessage.vue'
import { messageHandler } from '@/utils/messageHandler'
import { createChatCompletion } from '@/utils/api'
import { useSettingStore } from '@/stores/setting'
const settingStore = useSettingStore()
// 1. 输入框内容
const searchText = ref('')
// 2. 消息列表
const messages = ref([])
// // ref 包装后的结构（简化版）
// messages = {
//   value: [] // 真正的数组，存在 value 属性里
// }
// 3. 加载状态
const isLoading = ref(false)
// 4. 初始AI消息（常量）
const aiMessage = 'Hi, 我是你的AI小助手，有什么问题都可以问我！'
// 5. 建议提示词（常量）
const suggestedPrompts = [
  '如何快速上手Vue3框架',
  '入职字节跳动难吗？',
  '前端如何实现弹性布局',
  '喝酒脸红是会喝酒的表现吗？',
]
// 获取消息容器
const messagesContainer = ref(null)// ref 绑定模板中的消息容器 DOM 元素（用于控制滚动）
// 监听消息变化，滚动到底部
watch(messages, () => {
  nextTick(() => {
    if (messagesContainer.value) {
      //设置 scrollTop = scrollHeight → 滚动条滚到最底部，用户看到自己发送的消息；
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}, { deep: true })

// 处理发送消息
const handleSend = async () => {
  // 1. 前置校验：输入为空/AI正在回复中，直接返回（避免无效请求）
  if (!searchText.value.trim() || isLoading.value) return
  try {
    // 2. 标记加载状态：禁用发送按钮，展示加载动画
    isLoading.value = true;
    // 3. 格式化并添加用户消息 + 空AI消息占位
    // formatMessage：工具函数，标准化消息结构（包含role/content/id/loading等字段）
    // 添加用户消息
    messages.value.push(messageHandler.formatMessage('user', searchText.value.trim()));
    messages.value.push(messageHandler.formatMessage('assistant', '', ''))// 添加空的 reasoning_content

    // 获取最后一条消息
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.loading = true//标记AI消息为“加载中”
    searchText.value = ''//清空输入框
    // 调用API获取回复
    const messagesForAPI = messages.value.map(({ role, content }) => ({ role, content }))
    const response = await createChatCompletion(messagesForAPI)
    // 使用封装的响应处理函数   最后一条信息 处理响应
    await messageHandler.handleResponse(response, settingStore.settings.stream, (content, reasoning_content, tokens, speed) => {
      lastMessage.content = content
      lastMessage.reasoning_content = reasoning_content
      // （匹配 messageHandler 定义的 completion_tokens）
      lastMessage.completion_tokens = tokens
      lastMessage.speed = speed
    })
  } catch (error) {
    console.error('AI回复失败啦', error)
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.content = '抱歉，发生了一些错误，请稍后重试。'
  } finally {
    isLoading.value = false
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.loading = false
  }
}
const handleRegenerate = async () => {
  try {
    const lastUserMessage = messages.value[messages.value.length - 2]
    messages.value.splice(-2, 2);
    const newUserMmessage = {
      ...messageHandler.formatMessage('user', lastUserMessage.content),
      id: Date.now() + 1
    }
    messages.value.push(newUserMmessage)
    messages.value.push({
      ...messageHandler.formatMessage('assistant', '', ''),
      id: Date.now() + 1
    })
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.loading = true

    // 调用API获取回复
    const messagesForAPI = messages.value.map(({ role, content }) => ({ role, content }))
    const response = await createChatCompletion(messagesForAPI)
    // await handleStreamResponse                    response
    await messageHandler.handleResponse(response, settingStore.settings.stream, (content, reasoning_content, tokens, speed) => {
      lastMessage.content = content
      lastMessage.reasoning_content = reasoning_content // 更新 reasoning_content
      lastMessage.completion_tokens = tokens
      lastMessage.speed = speed
    },
    )
  } catch (error) {
    console.error('AI回复失败啦', error)
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.content = '抱歉，发生了一些错误，请稍后重试。'
  } finally {
    // isLoading.value = false
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.loading = false
  }
}
</script>

<style lang="scss" scoped>
.search-dialog {
  max-width: 640px;
  max-height: 600px;
  background-color: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden; //超出盒子范围的内容 直接切掉，不显示
  display: flex;
  flex-direction: column; //垂直  Flex 布局里的一个 排列方向设置。

  .search-header {
    padding: 12px;
    border-bottom: 3px solid #c1bed8; //边框

    .search-input {
      width: 100%;
      height: 40px;
      padding: 0 12px;
      display: flex;
      align-items: center; //垂直居中
      position: relative;

      input {
        border: none; //边框
        float: left; //左浮动
        flex: 1; //宽度
        outline: none; //轮廓线
        height: 100%;
        background: none; ///* 完全没背景 */
        font-size: 1rem; //  rem 和网页默认的字一样大 浏览器默认 1rem = 16px（通常情况）
        color: #000;

        &::placeholder {
          // & 是 SCSS 的父选择器引用
          // : :placeholder 是伪元素（前面有两个冒号） 
          color: #999;
        }
      }

      .action-btn {
        position: absolute;
        right: 8px; //右边
        top: 50%;
        transform: translateY(-50%);
        width: 28px;
        height: 28px;
        border: none;
        background: none;
        padding: 0;
        cursor: pointer;
        border-radius: 6px;
        display: flex;
        align-items: center; //垂直居中
        justify-content: center; //水平居中
        transition: background-color 0.3;

        img {
          width: 16px;
          height: 16px;
        }

        &:hover {
          background-color: rgba(0, 0, 0, 0.05);
        }
      }
    }
  }

  .dialog-content {
    flex: 1;
    padding: 12px;
    display: flex;
    overflow-y: auto; // 允许垂直滚动
    flex-direction: column;
    gap: 12px; // 消息之间的间距

    .initial-message {
      padding: 12px 12px;
      color: #000;
      font-size: 14px;
      line-height: 1.5;
      display: flex;
      align-items: center;
    }

    .suggested-prompts {
      margin-top: 24px;
      display: flex;
      flex-direction: column;
      gap: 12px;

      .prompt-title {

        font-size: 12px;
        color: #666;
        // padding-left: 12px;
        // border-left: 2px solid #666;
      }

      .prompt-list {
        display: flex;
        flex-direction: column;
        gap: 8px;

        .prompt-item {
          text-align: left;
          border: none;
          background: none;
          padding: 8px 12px;
          font-size: 14px;
          color: #000;
          cursor: pointer;
          transition: background-color 0.2s;
          display: flex;
          align-items: center;

          &:hover {
            background-color: #f0f0f0;
          }
        }
      }
    }

  }
}
</style>