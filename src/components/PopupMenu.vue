<script setup>
import { useChatStore } from '@/stores/chat'
import { Plus } from '@element-plus/icons-vue'
import DialogEdit from '@/components/DialogEdit.vue'
import { ref, onMounted, onUnmounted } from 'vue'

// 控制菜单显隐
const isVisible = ref(false)

const chatStore = useChatStore()
const dialogEdit = ref(null)
const handleClickOutside = (event) => {
  const wrapper = document.querySelector('.popup-wrapper')
  if (!wrapper.contains(event.target)) {
    isVisible.value = false
  }
}
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
// 创建新对话
const handleNewChat = () => {
  chatStore.createConversation();
  isVisible.value = false
}

const handleSwitchChat = (conversationId) => {
  chatStore.switchConversation(conversationId)
  isVisible.value = false
}
// 暴露给父组件的方法
// defineExpose({ toggle })
</script>

<template>
  <div class="popup-wrapper">
    <!-- 弹出菜单   为什么不把这个按钮像SettingsPanel一样放在ChatView呢? -->
    <!-- 因为SettingsPanel是element-plus的组件，点击其他地方会自己缩回去 -->
    <!-- popupMenu不会 要自己用 e.target.contains  判断收回 -->
    <button class="action-btn" @click="isVisible = !isVisible">
      <img src="@/assets/photo/弹出框.png" alt="弹出框" />
    </button>
    <!-- Transition: Vue 的内置过渡组件 -->
    <Transition enter-active-class="animate__animated animate__fadeInLeft"
      leave-active-class="animate__animated animate__fadeOutLeft">
      <div class="popup-menu" v-show="isVisible">
        <div class="menu-section">
          <el-button class="new-chat-btn" :icon="Plus" @click="handleNewChat">新对话</el-button>
        </div>
        <div class="divider"></div>
        <div class="menu-section">
          <div class="section-title">历史对话</div>
          <div class="history-list">
            <div class="menu-item" v-for="conversation in chatStore.conversations" :key="conversation.id"
              :class="{ active: conversation.id === chatStore.currentConversationId }"
              @click="handleSwitchChat(conversation.id)">
              <div class="item-content">
                <img src="../assets//photo/对话.png" alt="对话">
                <span :title="conversation.title">{{ conversation.title }}</span>
              </div>
              <div class="item-actions">
                <button class="action-btn" @click.stop="dialogEdit.openDialog(conversation.id,'edit')">
                  <img src="@/assets/photo/编辑.png" alt="edit" />
                </button>
                <button class="action-btn" @click.stop="dialogEdit.openDialog(conversation.id,'delete')">
                  <img src="@/assets/photo/删除.png" alt="delete" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
    <DialogEdit ref="dialogEdit" />
  </div>
</template>

<style lang="scss" scoped>
.popup-wrapper {
  position: relative;

  .action-btn {
    width: 2rem;
    height: 2rem;
    cursor: pointer;
    padding: 0;
    background: none;
    border-radius: 4px;
    display: flex;
    border: none;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;

    img {
      width: 1.4rem;
      height: 1.4rem;
      opacity: 1;
      background: none;
      transition: filter 0.2s;
    }

    &:hover {
      background-color: rgba(0, 0, 0, 0.05);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }
  }
}

.popup-menu {
  position: absolute;
  top: calc(100% + 12px); //top = 100% 的父元素高度 + 12px
  left: 0;
  width: 200px;
  background: #f7f7f7;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1), // 主阴影
    0 2px 4px -1px rgba(0, 0, 0, 0.06); // 次阴影
  z-index: 1000;
  padding: 0.5rem 0;
  margin-top: 0;
  animation-duration: 0.3s !important; // 动画时长0.3秒，!important确保优先级

  .menu-section {
    padding: 0.5rem 0;

    .section-title {
      padding: 0.5rem 1rem;
      font-size: 0.75rem;
      color: #6b7280;
      font-weight: 500;
    }

    .menu-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      /* 两端对齐，中间留空 */
      padding: 0.5rem 1rem;
      cursor: pointer;
      transition: background-color 0.2s ease;

      .item-content {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 0.5rem;

        img {
          width: 1rem;
          height: 1rem;
        }

        span {
          font-size: 0.875rem;
          /* 文字大小 14px */
          color: #374151;
          /* 文字颜色：深灰色 */
        }
      }

      .item-actions {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        transition: opacity 0.2s ease;

        .action-btn {
          width: 0.9rem;
          /* 按钮宽度 16px */
          height: 0.9rem;
          /* 按钮高度 16px */
          padding: 0;
          /* 移除内边距 */
          border: none;
          /* 移除边框 */
          background: none;
          /* 移除背景色 */
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 1;

          img {
            width: 100%;
            height: 100%;
          }
        }
      }

      &:hover,
      &.active {
        background-color: #e5e7eb;

        /* 背景*/
        /* 显示操作按钮 */
        .item-actions {
          opacity: 0.7;
        }
      }

      /* 当前选中项的特殊样式 */
      &.active {
        background-color: #e5e7eb;
        /* 背景色：浅灰色 */
        position: relative;
        /* 相对定位，用于放置指示条 */

        /* 左侧蓝色指示条 */
        &::before {
          content: '';
          /* 伪元素内容 */
          position: absolute;
          /* 绝对定位 */
          left: 0;
          /* 靠左对齐 */
          top: 0;
          /* 靠上对齐 */
          bottom: 0;
          /* 延伸到底部 */
          width: 3px;
          /* 指示条宽度 */
          background-color: #3f7af1;
          /* 指示条颜色：蓝色 */
          border-radius: 0 2px 2px 0;
          /* 右侧圆角 */
        }

        /* 选中项的文本样式 */
        span {
          color: #3f7af1;
          /* 文字颜色：蓝色 */
          font-weight: 500;
          /* 字重：中等 */
        }
      }
    }

    .new-chat-btn {
      width: 100%;
      justify-content: flex-start;
      border: none;
      background: none;
      height: 2.5rem;
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
      color: #374151;

      &:hover {
        background-color: #e5e7eb;
      }

      :deep(.el-icon) {
        margin-right: 0.5rem;
        font-size: 1rem;
      }
    }
  }

  .divider {
    height: 1px;
    background-color: #e5e7eb;
    margin: 0.25rem 0;
  }
}
</style>