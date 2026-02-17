<template>
  <el-dialog v-model="dialogVisible" :title="dialogType === 'edit' ? '编辑对话名称' : '确定删除对话?'" width="500" center
    :show-close="false" :close-on-click-modal="false" :close-on-press-escape="false">
    <!-- 叉 遮罩 esc -->
    <template v-if="dialogType === 'edit'">
      <el-input v-model="inputTitle" placeholder="请输入对话名称" maxlength="50" />
    </template>
    <!-- 删除模式显示警告文本 -->
    <template v-else>
      <div class="delete-warning">
        <el-icon class="warning-icon">
          <WarningFilled />
        </el-icon>
        <span>删除后，聊天记录将不可恢复。</span>
      </div>
    </template>
    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button :type="dialogType === 'edit' ? 'primary' : 'danger'" @click="handleConfirm">
        {{ dialogType === 'edit' ? '保存' : '删除' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useChatStore } from '@/stores/chat'
import { WarningFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
const chatStore = useChatStore()
const dialogVisible = ref(false)
const inputTitle = ref('')
const currentConversationId = ref(null)
const dialogType = ref('edit') // 新增：区分对话框类型（edit/delete）
const openDialog = (conversationId, type) => {
  currentConversationId.value = conversationId
  dialogType.value = type;
  if (type === 'edit') {
    const conversation = chatStore.conversations.find((conv) => conv.id === conversationId)
    inputTitle.value = conversation?.title || ''
  }
  dialogVisible.value = true
}
// 确认操作
const handleConfirm = () => {
  if (dialogType.value === 'edit') {
    if (inputTitle.value.trim().length === 0) {
      ElMessage.warning('请输入标题')
      return
    }
    chatStore.updateConversationTitle(currentConversationId.value, inputTitle.value)
    ElMessage.success('更新成功')
  } else {
    chatStore.deleteConversation(currentConversationId.value)
    ElMessage.success('删除成功')
  }
  dialogVisible.value = false
  // 清空输入框 等待下次点击openDialog
  inputTitle.value = ''
}
const handleCancel = () => {
  dialogVisible.value = false
  // 清空输入框 等待下次点击openDialog
  inputTitle.value = ''
}
defineExpose({
  openDialog,
})
</script>

<style lang="scss" scoped></style>