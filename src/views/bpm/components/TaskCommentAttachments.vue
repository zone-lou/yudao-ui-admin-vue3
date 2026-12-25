<template>
  <div
    v-if="showButton && (canUpload || uploading > 0)"
    class="task-comment-attachments print-hide-row"
  >
    <el-upload
      v-if="canUpload"
      action="#"
      :http-request="handleUpload"
      :show-file-list="false"
      multiple
    >
      <el-button type="primary" plain size="small">
        <Icon icon="ep:upload" class="mr-1" />上传附件
      </el-button>
    </el-upload>
    <span v-if="uploading > 0" class="upload-status">附件上传中（{{ uploading }}）</span>
  </div>

  <el-dialog v-model="visible" title="办理附件" width="800px" append-to-body>
    <el-table :data="shownAttachments" border>
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column prop="filename" label="文件名称" min-width="260" show-overflow-tooltip />
      <el-table-column label="操作" width="180" align="center">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="handlePreview(row)">预览</el-button>
          <el-button link type="primary" size="small" @click="handleDownload(row)">下载</el-button>
          <el-button
            v-if="canRemove(row)"
            link
            type="danger"
            size="small"
            :disabled="deleting"
            @click="handleRemove(row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { UploadRequestOptions } from 'element-plus'
import { ElMessageBox } from 'element-plus'
import { CommentAttachApi } from '@/api/bpm/commentattach'
import { uploadReturnInfo } from '@/api/infra/file'
import * as ConfigApi from '@/api/infra/config'
import { openFilePreview } from '@/utils/filePreview'
import { downloadFileByUrl } from '@/utils/fileDownload'
import { useMessage } from '@/hooks/web/useMessage'
import { useUserStore } from '@/store/modules/user'

interface TaskAttachmentItem {
  id?: number
  taskId: string
  filepath: string
  filename: string
  fileextension?: string
  creator?: string
}

const props = withDefaults(
  defineProps<{
    docId?: string | number
    docType: string
    taskId?: string
    nodeName?: string
    canUpload?: boolean
    showButton?: boolean
    historyMode?: boolean
    initialAttachments?: any[]
  }>(),
  {
    docId: undefined,
    taskId: undefined,
    nodeName: '',
    canUpload: false,
    showButton: false,
    historyMode: false,
    initialAttachments: () => []
  }
)

const emit = defineEmits<{ loaded: [items: TaskAttachmentItem[]] }>()

const message = useMessage()
const userStore = useUserStore()
const attachments = ref<TaskAttachmentItem[]>([])
const visible = ref(false)
const selectedTaskIds = ref<string[]>([])
const uploading = ref(0)
const deleting = ref(false)
const previewBase = ref('')
const internalPrefix = ref('')

const normalizeTaskIds = (taskIds?: string | string[]): string[] => {
  if (!taskIds) return []
  const list = Array.isArray(taskIds) ? taskIds : [taskIds]
  return Array.from(
    new Set(
      list
        .filter((id) => id !== undefined && id !== null && String(id) !== '')
        .map((id) => String(id))
    )
  )
}

const normalizeAttachment = (item: any): TaskAttachmentItem => ({
  ...item,
  id: item.id,
  taskId: String(item.taskId ?? item.task_id ?? ''),
  filepath: item.fileUrl || item.filepath || item.filePath || '',
  filename: item.filename || item.fileName || '附件',
  fileextension: item.fileextension || item.fileExtension || '',
  creator: item.creator != null ? String(item.creator) : undefined
})

const shownAttachments = computed(() =>
  attachments.value.filter((item) => selectedTaskIds.value.includes(String(item.taskId)))
)

let loadVersion = 0
const load = async () => {
  const version = ++loadVersion
  if (props.historyMode && props.initialAttachments?.length) {
    attachments.value = props.initialAttachments
      .map(normalizeAttachment)
      .filter((item) => Boolean(item.taskId))
    emit('loaded', attachments.value)
    return
  }

  const rawDocId = props.docId
  if (rawDocId === undefined || rawDocId === null || String(rawDocId) === '' || String(rawDocId) === 'undefined' || String(rawDocId) === 'null') {
    attachments.value = []
    return
  }

  try {
    const res = await CommentAttachApi.getAttachListByDoc({
      docId: String(rawDocId),
      docType: props.docType
    })
    if (version !== loadVersion) return
    attachments.value = (res || [])
      .map(normalizeAttachment)
      .filter((item: TaskAttachmentItem) => Boolean(item.taskId))
    emit('loaded', attachments.value)
  } catch (error) {
    console.error(`[${props.docType}] 加载办理附件失败:`, error)
  }
}

const count = (taskIds?: string | string[]) => {
  const ids = normalizeTaskIds(taskIds)
  if (!ids.length) return 0
  return attachments.value.filter((item) => ids.includes(String(item.taskId))).length
}

const show = (taskIds?: string | string[]) => {
  const ids = normalizeTaskIds(taskIds)
  if (!ids.length) return
  selectedTaskIds.value = ids
  visible.value = true
}

const canRemove = (row: TaskAttachmentItem) =>
  Boolean(props.canUpload && props.taskId && row.id) &&
  String(row.taskId) === String(props.taskId) &&
  (!row.creator || String(row.creator) === String(userStore.getUser.id))

const handlePreview = async (row: TaskAttachmentItem) => {
  try {
    await openFilePreview(row, {
      previewBase: previewBase.value,
      internalPrefix: internalPrefix.value
    })
  } catch (error) {
    message.error(error instanceof Error ? error.message : '附件预览失败，请稍后重试')
  }
}

const handleDownload = async (row: TaskAttachmentItem) => {
  if (!row.filepath) {
    message.warning('文件路径为空，无法下载')
    return
  }
  try {
    await downloadFileByUrl(row.filepath, row.filename || '附件')
  } catch {
    message.error('附件下载失败，请稍后重试')
  }
}

const handleRemove = async (row: TaskAttachmentItem) => {
  if (!canRemove(row) || deleting.value || !row.id) return
  try {
    await ElMessageBox.confirm(`确认删除附件“${row.filename}”吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }
  deleting.value = true
  try {
    await CommentAttachApi.deleteCommentAttach(row.id)
    await load()
    message.success('附件已删除')
    if (!shownAttachments.value.length) {
      visible.value = false
    }
  } catch (error) {
    console.error('删除办理附件失败:', error)
  } finally {
    deleting.value = false
  }
}

const handleUpload = async (options: UploadRequestOptions) => {
  const docId = props.docId
  const taskId = props.taskId
  if (!docId || !taskId || !props.canUpload) {
    options.onError(new Error('当前节点不支持上传办理附件') as any)
    return
  }
  uploading.value++
  try {
    const formData = new FormData()
    formData.append('file', options.file)
    const uploadRes = await uploadReturnInfo(formData)
    const fileResponse = uploadRes?.data || uploadRes
    let fileName = options.file.name
    let fileUrl = ''
    if (typeof fileResponse === 'object' && fileResponse !== null) {
      fileName = fileResponse.name || options.file.name
      fileUrl = fileResponse.url || fileResponse.filepath || fileResponse.path || ''
    } else if (typeof uploadRes === 'string') {
      fileUrl = uploadRes
    }
    if (!fileUrl) {
      throw new Error('上传未返回有效文件地址，请重试')
    }
    const extension =
      fileName && fileName.lastIndexOf('.') > -1
        ? fileName.substring(fileName.lastIndexOf('.') + 1)
        : ''

    await CommentAttachApi.createCommentAttach({
      taskId: String(taskId),
      filepath: fileUrl,
      filename: fileName,
      fileextension: extension,
      docType: props.docType,
      docId: String(docId),
      commentType: props.nodeName || '办理意见附件'
    } as any)

    options.onSuccess(uploadRes)
    if (String(props.docId) === String(docId)) {
      await load()
    }
    message.success('附件上传成功')
  } catch (error) {
    options.onError(error as any)
    message.error(error instanceof Error ? error.message : '附件上传失败')
  } finally {
    uploading.value--
  }
}

/** 仅在有文件正在上传中时提示稍候，绝不阻断正常流程发送 */
const validateUploading = () => {
  if (uploading.value > 0) {
    message.warning('附件正在上传中，请稍候再操作')
    throw new Error('附件正在上传中，请稍候再操作')
  }
}

watch(
  () => [props.docId, props.docType, props.historyMode],
  () => {
    visible.value = false
    load()
  },
  { immediate: true }
)

onMounted(async () => {
  const results = await Promise.allSettled([
    ConfigApi.getConfigKey('url.fileview.address'),
    ConfigApi.getConfigKey('url.internal.prefix')
  ])
  if (results[0].status === 'fulfilled') previewBase.value = results[0].value || ''
  if (results[1].status === 'fulfilled') internalPrefix.value = results[1].value || ''
})

defineExpose({
  load,
  count,
  show,
  upload: handleUpload,
  uploading,
  validateUploading
})
</script>

<style scoped>
.task-comment-attachments {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.upload-status {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

@media print {
  .task-comment-attachments {
    display: none !important;
  }
}
</style>
