<template>
  <div class="process-detail-header">
    <div class="process-detail-title" :title="title">{{ title }}</div>
    <div class="process-detail-meta">
      <div
        v-if="submitter || avatar"
        class="bg-gray-100 h-35px rounded-3xl flex items-center p-8px gap-2 dark:color-gray-600"
      >
        <el-avatar v-if="avatar" :size="28" :src="avatar" />
        <el-avatar v-else-if="submitter" :size="28">{{ submitter.substring(0, 1) }}</el-avatar>
        {{ submitter }}
      </div>
      <div v-if="submittedAt" class="text-#878c93">{{ submittedAt }} 提交</div>
    </div>
    <dict-tag v-if="status" :type="DICT_TYPE.BPM_PROCESS_INSTANCE_STATUS" :value="status" />
    <template v-if="wordTarget">
      <el-button size="small" type="success" class="process-print-button" @click="handlePrint">
        <Icon icon="ep:printer" class="mr-5px" /> 打印
      </el-button>
      <el-button
        size="small"
        type="primary"
        class="process-print-button"
        :loading="downloadLoading"
        :disabled="downloadDisabled"
        @click="handleDownload"
      >
        <Icon icon="ep:download" class="mr-5px" /> 下载
      </el-button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onActivated, onDeactivated, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { HistoryWorkflowApi, type HistoryWorkflowParams } from '@/api/bpm/historyWorkflow'
import { downloadProcessInstancePrintWord } from '@/api/bpm/processInstance'
import { DICT_TYPE } from '@/utils/dict'
import download from '@/utils/download'

const props = defineProps<{
  title?: string
  submitter?: string
  avatar?: string
  submittedAt?: string
  status?: number | string
  wordTarget?: { id: string } | ({ source: 'history' } & HistoryWorkflowParams)
  downloadDisabled?: boolean
}>()

const router = useRouter()
const message = useMessage()
const downloadLoading = ref(false)

const handlePrint = () => {
  if (!props.wordTarget) return
  const { href } = router.resolve({ path: '/office-editor', query: props.wordTarget })
  window.open(href, '_blank', 'noopener')
}

const handleDownload = async () => {
  const target = props.wordTarget
  if (!target || props.downloadDisabled || downloadLoading.value) return
  const id = 'id' in target ? target.id : target.processInstanceId || target.projectId
  const name = String(props.title || id).replace(/[\\/:*?"<>|]/g, '_')
  downloadLoading.value = true
  try {
    const data =
      'id' in target
        ? await downloadProcessInstancePrintWord(target.id)
        : await HistoryWorkflowApi.downloadPrintWord({
            processInstanceId: target.processInstanceId,
            projectId: target.projectId
          })
    download.word(data, `${name}_阅办单.docx`)
  } catch {
    message.error('阅办单下载失败，请稍后重试')
  } finally {
    downloadLoading.value = false
  }
}

let detailPaddingStyle: HTMLStyleElement | undefined
const applyDetailPadding = () => {
  if (!detailPaddingStyle) {
    detailPaddingStyle = document.createElement('style')
    detailPaddingStyle.textContent = ':root { --app-content-padding: 5px !important; }'
  }
  if (!detailPaddingStyle.isConnected) document.head.appendChild(detailPaddingStyle)
}
const removeDetailPadding = () => {
  detailPaddingStyle?.remove()
}

// 缓存页面切走后停止影响全局布局，返回时恢复办理页样式。
onMounted(applyDetailPadding)
onActivated(applyDetailPadding)
onDeactivated(removeDetailPadding)
onUnmounted(removeDetailPadding)
</script>

<style scoped>
.process-detail-header {
  position: relative;
  z-index: 4;
  display: flex;
  align-items: center;
  min-width: 0;
  padding-right: 130px;
}

.process-detail-title {
  min-width: 0;
  margin-right: 10px;
  margin-bottom: 5px;
  overflow: hidden;
  font-size: 26px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.process-detail-meta {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  height: 35px;
  margin-right: 10px;
  font-size: 13px;
  gap: 20px;
}

.process-print-button {
  flex-shrink: 0;
  margin-left: 15px;
}
</style>
