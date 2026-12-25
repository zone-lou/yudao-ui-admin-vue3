<template>
  <div class="oa-container">
    <TaskCommentAttachments
      ref="taskAttachmentsRef"
      doc-type="CONFFLOW"
      :doc-id="currentDocId"
      :task-id="props.taskId"
      :node-name="props.currentNode?.name"
      :can-upload="canUploadTaskAttach"
      :history-mode="props.historyMode"
      :initial-attachments="props.attachments"
      @loaded="processActivityNodes"
    />
    <div
      v-if="showEditToolbar"
      class="print-hide-row edit-toolbar"
      style="gap: 12px"
    >
      <CommentTemplatePicker
        ref="commentTemplatePickerRef"
        v-if="hasEditableOpinion"
        v-model="currentOpinion"
        :task-id="props.taskId"
      />
      <el-button
        v-if="canEditConferenceInfo"
        type="primary"
        size="small"
        @click="handleEditConferenceInfo"
      >修改会议报告单信息</el-button>
    </div>
    <div class="doc-title">义乌市自然资源和规划局会议报告单</div>

    <table class="oa-table">
      <colgroup>
        <col style="width: 160px" />
        <col />
        <col style="width: 160px" />
        <col />
      </colgroup>

      <tbody>
        <tr class="h-row">
          <td class="label-cell">会议名称</td>
          <td>{{ title }}</td>
          <td class="label-cell">会议时间</td>
          <td>{{ startDate }}</td>
        </tr>

        <tr class="h-row">
          <td class="label-cell">会议地点</td>
          <td>{{ venue }}</td>
          <td class="label-cell">召集单位<br />及召集人</td>
          <td>{{ joinUnit }}</td>
        </tr>

        <tr class="h-row">
          <td class="label-cell">我局参会科室</td>
          <td>{{ offerUnit }}</td>
          <td class="label-cell">我局参会人员</td>
          <td>{{ offerPerson }}</td>
        </tr>

        <tr>
          <td class="label-cell">会议主要内容<br />及我局承办事项</td>
          <td colspan="3" class="h-large" style="padding: 10px">
            <div class="editor-content-view" v-html="content || ''"></div>
          </td>
        </tr>

        <tr>
          <td class="label-cell">参会人员<br />会议表态情况<br />及建议意见</td>
          <td colspan="3" class="h-medium" style="padding: 10px">
            {{ situation }}
          </td>
        </tr>

        <tr>
          <td class="label-cell">附件</td>
          <td colspan="3" style="padding: 10px">
            <div v-if="fileList.length > 0">
              <div v-for="(file, index) in fileList" :key="index" style="margin-bottom: 5px">
                <span class="link-type cursor-pointer" @click="handlePreview(file)">{{ file.name }}</span>
                <el-button
                  link
                  type="primary"
                  size="small"
                  @click="handlePreview(file)"
                  class="ml-2"
                >
                  预览
                </el-button>
                <el-button link type="primary" size="small" @click="handleDownload(file)">
                  下载
                </el-button>
              </div>
            </div>
            <span v-else>无</span>
          </td>
        </tr>

        <!-- 科室负责人审核 -->
        <tr v-if="isEditable('科室负责人')">
          <td class="label-cell" rowspan="2">科室负责人审核</td>
          <td colspan="3" class="h-medium data-text" style="padding: 10px">
            <div
              v-for="(item, index) in deptHeadList"
              :key="'dept-prev-' + index"
              class="opinion-row-box min-h-[24px] mb-2"
            >
              <div>{{ item.comment }}</div>
              <div
                v-if="getRowAttachCount(item) > 0"
                class="opinion-side-actions print-hide-row"
              >
                <el-button
                  type="primary"
                  size="small"
                  @click="showRowAttachments(item)"
                >
                  附件({{ getRowAttachCount(item) }})
                </el-button>
              </div>
            </div>
            <div class="opinion-row-box">
              <el-input
                v-model="currentOpinion"
                @dblclick="commentTemplatePickerRef?.open()"
                type="textarea"
                :rows="3"
                placeholder="请输入您的意见"
                class="w-full h-full"
              />
              <div v-if="canUploadTaskAttach" class="opinion-side-actions print-hide-row">
                <el-upload
                  action="#"
                  :http-request="handleTaskUpload"
                  :show-file-list="false"
                  multiple
                >
                  <el-button type="primary" plain size="small" :loading="isTaskUploading">
                    <Icon v-if="!isTaskUploading" icon="ep:upload" class="mr-1" />
                    {{ isTaskUploading ? '上传中' : '上传附件' }}
                  </el-button>
                </el-upload>
                <el-button
                  v-if="getActiveAttachCount() > 0"
                  type="primary"
                  size="small"
                  @click="showActiveAttachments"
                >
                  附件({{ getActiveAttachCount() }})
                </el-button>
              </div>
            </div>
          </td>
        </tr>
        <tr v-else-if="deptHeadList.length > 0">
          <td class="label-cell" rowspan="2">科室负责人审核</td>
          <td colspan="3" style="height: 50px; padding: 10px">
            <div
              v-for="(item, index) in deptHeadList"
              :key="'dept-' + index"
              class="opinion-row-box min-h-[24px] mb-1"
            >
              <div>{{ item.comment }}</div>
              <div
                v-if="getRowAttachCount(item) > 0"
                class="opinion-side-actions print-hide-row"
              >
                <el-button
                  type="primary"
                  size="small"
                  @click="showRowAttachments(item)"
                >
                  附件({{ getRowAttachCount(item) }})
                </el-button>
              </div>
            </div>
          </td>
        </tr>
        <tr v-else>
          <!-- 如果没有科室负责人节点意见且当前不可编辑，保持空行 -->
          <td class="label-cell" rowspan="2">科室负责人审核</td>
          <td colspan="3" style="height: 50px; padding: 10px"></td>
        </tr>

        <tr v-if="isEditable('科室负责人')">
          <td colspan="3" class="footer-row">
            <div class="footer-content" style="justify-content: flex-start; padding-left: 20px">
              <span
                >办理人员：<span class="sign-input">{{ userStore.getUser.nickname }}</span></span
              >
              <span
                >办理日期：<span class="sign-input">{{ formatDate(new Date()) }}</span></span
              >
            </div>
          </td>
        </tr>
        <tr v-else>
          <td colspan="3" class="footer-row">
            <div class="footer-content" style="justify-content: flex-start; padding-left: 20px">
              <span
                >办理人员：<span class="sign-input">{{ deptHeadHandler }}</span></span
              >
              <span
                >办理日期：<span class="sign-input">{{ deptHeadDate }}</span></span
              >
            </div>
          </td>
        </tr>

        <tr>
          <td class="label-cell">分管领导阅签</td>
          <td colspan="3" class="nested-table-container">
            <table class="nested-table">
              <tbody>
                <tr>
                  <td class="sub-header" style="width: 60%">办理意见</td>
                  <td class="sub-header" style="width: 20%">办理人员</td>
                  <td class="sub-header" style="width: 20%">办理日期</td>
                </tr>
                <tr v-if="isEditable('分管领导') || isEditable('局领导')" class="print-hide-row">
                  <td class="sub-content" style="padding: 4px 8px">
                    <el-input
                      v-model="currentOpinion"
                      @dblclick="commentTemplatePickerRef?.open()"
                      type="textarea"
                      :rows="2"
                      placeholder="请输入您的意见"
                    />
                  </td>
                  <td class="sub-content" style="text-align: center; vertical-align: middle">
                    {{ userStore.getUser.nickname }}
                  </td>
                  <td class="sub-content" style="text-align: center; vertical-align: middle">
                    <div class="task-date-cell">
                      <span>{{ formatDate(new Date()) }}</span>
                      <div
                        v-if="canUploadTaskAttach"
                        class="opinion-side-actions nested-side-actions print-hide-row"
                      >
                        <el-upload
                          action="#"
                          :http-request="handleTaskUpload"
                          :show-file-list="false"
                          multiple
                        >
                          <el-button type="primary" plain size="small" :loading="isTaskUploading">
                            <Icon v-if="!isTaskUploading" icon="ep:upload" class="mr-1" />
                            {{ isTaskUploading ? '上传中' : '上传附件' }}
                          </el-button>
                        </el-upload>
                        <el-button
                          v-if="getActiveAttachCount() > 0"
                          type="primary"
                          size="small"
                          @click="showActiveAttachments"
                        >
                          附件({{ getActiveAttachCount() }})
                        </el-button>
                      </div>
                    </div>
                  </td>
                </tr>
                <tr v-for="(item, index) in deputyLeaderList" :key="index">
                  <td class="sub-content">{{ item.comment }}</td>
                  <td class="sub-content" style="text-align: center">{{
                    item.assigneeUser?.nickname
                  }}</td>
                  <td class="sub-content" style="text-align: center">
                    <div class="task-date-cell">
                      <span>{{ formatDate(item.endTime) }}</span>
                      <div
                        v-if="getRowAttachCount(item) > 0"
                        class="opinion-side-actions nested-side-actions print-hide-row"
                      >
                        <el-button
                          type="primary"
                          size="small"
                          @click="showRowAttachments(item)"
                        >
                          附件({{ getRowAttachCount(item) }})
                        </el-button>
                      </div>
                    </div>
                  </td>
                </tr>
                <!-- 当既不可编辑，也没有数据时，兜底显示一行空行 -->
                <tr
                  v-if="
                    deputyLeaderList.length === 0 &&
                    !(isEditable('分管领导') || isEditable('局领导'))
                  "
                >
                  <td class="sub-content"></td>
                  <td class="sub-content"></td>
                  <td class="sub-content"></td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>

        <!-- 局长阅签 -->
        <tr v-if="isEditable('局长') || isEditable('主要领导')">
          <td class="label-cell" rowspan="2">局长阅签</td>
          <td colspan="3" class="h-medium data-text" style="padding: 10px">
            <div
              v-for="(item, index) in directorList"
              :key="'dir-prev-' + index"
              class="opinion-row-box min-h-[24px] mb-2"
            >
              <div>{{ item.comment }}</div>
              <div
                v-if="getRowAttachCount(item) > 0"
                class="opinion-side-actions print-hide-row"
              >
                <el-button
                  type="primary"
                  size="small"
                  @click="showRowAttachments(item)"
                >
                  附件({{ getRowAttachCount(item) }})
                </el-button>
              </div>
            </div>
            <div class="opinion-row-box">
              <el-input
                v-model="currentOpinion"
                @dblclick="commentTemplatePickerRef?.open()"
                type="textarea"
                :rows="3"
                placeholder="请输入局长批示"
                class="w-full h-full"
              />
              <div v-if="canUploadTaskAttach" class="opinion-side-actions print-hide-row">
                <el-upload
                  action="#"
                  :http-request="handleTaskUpload"
                  :show-file-list="false"
                  multiple
                >
                  <el-button type="primary" plain size="small" :loading="isTaskUploading">
                    <Icon v-if="!isTaskUploading" icon="ep:upload" class="mr-1" />
                    {{ isTaskUploading ? '上传中' : '上传附件' }}
                  </el-button>
                </el-upload>
                <el-button
                  v-if="getActiveAttachCount() > 0"
                  type="primary"
                  size="small"
                  @click="showActiveAttachments"
                >
                  附件({{ getActiveAttachCount() }})
                </el-button>
              </div>
            </div>
          </td>
        </tr>
        <tr v-else-if="directorList.length > 0">
          <td class="label-cell" rowspan="2">局长阅签</td>
          <td colspan="3" style="height: 50px; padding: 10px">
            <div
              v-for="(item, index) in directorList"
              :key="'dir-' + index"
              class="opinion-row-box min-h-[24px] mb-1"
            >
              <div>{{ item.comment }}</div>
              <div
                v-if="getRowAttachCount(item) > 0"
                class="opinion-side-actions print-hide-row"
              >
                <el-button
                  type="primary"
                  size="small"
                  @click="showRowAttachments(item)"
                >
                  附件({{ getRowAttachCount(item) }})
                </el-button>
              </div>
            </div>
          </td>
        </tr>
        <tr v-else>
          <!-- 局长未审批时占位空行 -->
          <td class="label-cell" rowspan="2">局长阅签</td>
          <td colspan="3" style="height: 50px; padding: 10px"></td>
        </tr>

        <tr v-if="isEditable('局长') || isEditable('主要领导')">
          <td colspan="3" class="footer-row">
            <div class="footer-content" style="justify-content: center">
              <span
                >办理人员：<span class="sign-input">{{ userStore.getUser.nickname }}</span></span
              >
              <span style="margin-left: 50px"
                >日期：<span class="sign-input">{{ formatDate(new Date()) }}</span></span
              >
            </div>
          </td>
        </tr>
        <tr v-else>
          <td colspan="3" class="footer-row">
            <div class="footer-content" style="justify-content: start">
              <span style="margin-left: 20px"
                >办理人员：<span class="sign-input">{{ directorHandler }}</span></span
              >
              <span
                >办理日期：<span class="sign-input">{{ directorDate }}</span></span
              >
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { formatTaskOpinion } from '@/utils/bpmOpinion'
import { useTaskOpinionDraft } from '@/hooks/bpm/useTaskOpinionDraft'
import {
  selectOpinionTasks,
  collectTaskAttachmentIds,
  collectActiveTaskAttachmentIds
} from '@/hooks/bpm/taskOpinion'
import CommentTemplatePicker from '@/components/CommentTemplatePicker/index.vue'
import TaskCommentAttachments from '@/views/bpm/components/TaskCommentAttachments.vue'
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { dateUtil } from '@/utils/dateUtil'
import { useUserStore } from '@/store/modules/user'
import { ConfflowApi, Confflow } from '@/api/bpm/confflow' // 引入API
import { propTypes } from '@/utils/propTypes'
import { openFilePreview } from '@/utils/filePreview'
import * as ConfigApi from '@/api/infra/config'
import { ElMessage } from 'element-plus'
import { downloadFileByUrl } from '@/utils/fileDownload'

defineOptions({ name: 'BpmConfflowDetail' })

const props = defineProps({
  id: propTypes.oneOfType([Number, String]).def(undefined),
  activityNodes: propTypes.array.def([]),
  attachments: propTypes.array.def([]),
  historyMode: propTypes.bool.def(false),
  taskId: propTypes.string.def(undefined), // 当前任务ID
  currentNode: propTypes.object.def({}) // 当前节点信息
})

const { query } = useRoute()
const router = useRouter()
const detailLoading = ref(false)
const detailData = ref<Partial<Confflow>>({})
const userStore = useUserStore()
const commentTemplatePickerRef = ref<InstanceType<typeof CommentTemplatePicker>>()
const taskAttachmentsRef = ref<InstanceType<typeof TaskCommentAttachments>>()
const currentOpinion = useTaskOpinionDraft(() => props.taskId, () => props.activityNodes || []) // 当前正在填写的办理意见

const CONFFLOW_UPLOAD_NODE_IDS = new Set([
  'Activity_1h0l7v8', // 科室负责人审核
  'Activity_0zb91fz', // 科室分管领导阅签
  'Activity_0v3nk6f', // 相关分管领导阅签
  'Activity_1q3gsuj' // 局长阅签
])
const CONFFLOW_NO_UPLOAD_NODE_IDS = new Set([
  'Activity_02rawmy', // 科室登记
  'Activity_0q3ei99' // 相关科室阅办
])
const EDITABLE_OPINION_KEYS = ['科室负责人', '分管领导', '局领导', '局长', '主要领导']

/** 格式化日期 */
const formatDate = (val: any) => {
  if (!val) return ''
  return dateUtil(val).format('YYYY-MM-DD HH:mm')
}
// Template data fields
const title = computed(() => detailData.value.title)
const startDate = computed(() => formatDate(detailData.value.startDate))
const venue = computed(() => detailData.value.venue)
const joinUnit = computed(() => detailData.value.joinUnit)
const offerUnit = computed(() => detailData.value.offerUnit)
const offerPerson = computed(() => detailData.value.offerPerson)
const content = computed(() => detailData.value.content)
const situation = computed(() => detailData.value.situation)

// Historical Opinions
const deptHeadList = ref<any[]>([])
const deptHeadHandler = computed(
  () =>
    (deptHeadList.value.length > 0
      ? deptHeadList.value[deptHeadList.value.length - 1].assigneeUser?.nickname
      : '') || ''
)
const deptHeadDate = computed(() =>
  deptHeadList.value.length > 0
    ? formatDate(deptHeadList.value[deptHeadList.value.length - 1].endTime)
    : ''
)

const directorList = ref<any[]>([])
const directorHandler = computed(
  () =>
    (directorList.value.length > 0
      ? directorList.value[directorList.value.length - 1].assigneeUser?.nickname
      : '') || ''
)
const directorDate = computed(() =>
  directorList.value.length > 0
    ? formatDate(directorList.value[directorList.value.length - 1].endTime)
    : ''
)

const deputyLeaderList = ref<any[]>([])

// --- 附件相关状态 ---
const fileList = ref<any[]>([])
const fileViewBaseUrl = ref('')

const internalPrefix = ref('') // 内网地址前缀

/** 获取详情数据 */
const getInfo = async () => {
  const queryId = Number(props.id || query.id)
  if (!queryId) return

  detailLoading.value = true
  try {
    fileViewBaseUrl.value = await ConfigApi.getConfigKey('url.fileview.address')
    internalPrefix.value = await ConfigApi.getConfigKey('url.internal.prefix')
    const res = await ConfflowApi.getConfflow(queryId)
    if (!res) {
      ElMessage.error('未找到相关会议报告单详情')
      detailLoading.value = false
      return
    }
    detailData.value = res || {}
    // 优先使用后端返回的结构化附件列表
    if (props.historyMode) {
      fileList.value = props.attachments.map((item: any) => ({
        name: item.fileName || item.filename || '',
        url: item.fileUrl || item.filePath || item.filepath || ''
      }))
    } else if (res.fileList && res.fileList.length > 0) {
      fileList.value = res.fileList.map((item: any) => ({
        name: item.fileName || '',
        url: item.fileUrl || item.filePath || ''
      }))
    } else {
      processFileList(res.attachFilePath)
    }
    processActivityNodes()
  } finally {
    detailLoading.value = false
  }
}

/** 暴露给父组件的方法：获取当前填写的意见 */
const getOpinion = () => {
  taskAttachmentsRef.value?.validateUploading()
  // 识别哪些节点名是属于要在“体现在表格内的节点”
  const inlineKeywords = ['科室负责人', '局长', '主要领导', '分管领导', '局领导']
  const nodeName = props.currentNode?.name || ''
  const isInlineNode = inlineKeywords.some((keyword) => nodeName.includes(keyword))

  if (isInlineNode) {
    return currentOpinion.value
  }
  return undefined
}

const getFormValues = async () => {
  taskAttachmentsRef.value?.validateUploading()
  return {}
}

/** 判断当前节点是否可编辑 */
const isEditable = (keyword: string) => {
  if (!props.taskId) return false
  const nodeName = props.currentNode?.name || ''
  if (keyword === '局长' && nodeName.includes('分管')) {
    return false
  }
  return nodeName.indexOf(keyword) !== -1
}

// 与收文登记一致：只向当前登记任务办理人展示修改入口。
const canEditConferenceInfo = computed(() =>
  !props.historyMode && Boolean(props.taskId) &&
  (props.currentNode?.id === 'Activity_02rawmy' || props.currentNode?.name === '科室登记')
)
const hasEditableOpinion = computed(() => EDITABLE_OPINION_KEYS.some((key) => isEditable(key)))
const currentDocId = computed(() => {
  const loadedId = Number(detailData.value?.id)
  if (Number.isSafeInteger(loadedId) && loadedId > 0) return loadedId
  const fallbackId = Number(props.id || query.id)
  return Number.isSafeInteger(fallbackId) && fallbackId > 0 ? fallbackId : undefined
})
const canUploadTaskAttach = computed(() => {
  if (props.historyMode || !props.taskId) return false
  const nodeId = String(props.currentNode?.id || '')
  const nodeName = String(props.currentNode?.name || '')
  if (CONFFLOW_NO_UPLOAD_NODE_IDS.has(nodeId)) return false
  if (
    nodeName.includes('科室登记') ||
    nodeName.includes('办公室') ||
    nodeName.includes('相关科室') ||
    nodeName.includes('阅办')
  ) {
    return false
  }
  if (CONFFLOW_UPLOAD_NODE_IDS.has(nodeId)) return true
  return ['科室负责人', '分管领导', '局领导', '局长', '主要领导'].some((keyword) =>
    nodeName.includes(keyword)
  )
})
const showEditToolbar = computed(() => canEditConferenceInfo.value || hasEditableOpinion.value)
const handleTaskUpload = (options: any) => taskAttachmentsRef.value?.upload(options)
const isTaskUploading = computed(() => (taskAttachmentsRef.value?.uploading || 0) > 0)
const activeAttachTaskIds = computed(() =>
  collectActiveTaskAttachmentIds(props.activityNodes, props.taskId)
)
const getActiveAttachCount = () => taskAttachmentsRef.value?.count(activeAttachTaskIds.value) || 0
const showActiveAttachments = () => taskAttachmentsRef.value?.show(activeAttachTaskIds.value)
const getRowAttachCount = (item: any) =>
  taskAttachmentsRef.value?.count(item?.attachmentTaskIds || item?.taskId) || 0
const showRowAttachments = (item: any) =>
  taskAttachmentsRef.value?.show(item?.attachmentTaskIds || item?.taskId)

const handleEditConferenceInfo = () => {
  const id = props.id || query.id
  if (!id) return
  router.push({
    name: 'OAconfflowCreate',
    query: {
      id,
      returnProcessInstanceId: query.id,
      returnTaskId: props.taskId
    }
  })
}

const AUTO_REGISTER_REASONS = new Set(['系统自动完成来文登记', '提交业务表单并完成登记'])

/** 分类处理办理节点意见 */
const processActivityNodes = () => {
  deptHeadList.value = []
  directorList.value = []
  deputyLeaderList.value = []

  if (!props.activityNodes || props.activityNodes.length === 0) return

  const opinionTasks = selectOpinionTasks(props.activityNodes)
  opinionTasks.forEach(({ node, task }) => {
    if (AUTO_REGISTER_REASONS.has(task.reason)) {
      return
    }
    if (task.status === 1) {
      return // 处理中的任务不渲染到已完成列表里
    }
    if (task.status != null && task.status !== 2) return

    const attachmentTaskIds = collectTaskAttachmentIds(props.activityNodes, task, node.id)
    const hasTaskAttach = (taskAttachmentsRef.value?.count(attachmentTaskIds) || 0) > 0
    if (task.reason || hasTaskAttach) {
      const name = node.name || ''
      const info = {
        comment: task.reason ? formatTaskOpinion(task.reason) : '',
        assigneeUser: task.assigneeUser,
        endTime: node.endTime || task.endTime,
        taskId: String(task.id || ''),
        attachmentTaskIds
      }

      if (name.includes('科室负责人')) {
        deptHeadList.value.push(info)
      } else if (name.includes('分管领导') || name.includes('局领导')) {
        deputyLeaderList.value.push(info)
      } else if (name.includes('局长') || name.includes('主要领导')) {
        directorList.value.push(info)
      }
    }
  })
}

// 监听 activityNodes 变化
watch(
  () => [props.activityNodes, props.taskId],
  () => {
    processActivityNodes()
  },
  { immediate: true }
)

/** 处理附件字符串 */
const processFileList = (pathStr: string | undefined) => {
  if (!pathStr) {
    fileList.value = []
    return
  }

  let paths: any[] = []
  try {
    const parsed = JSON.parse(pathStr)
    if (Array.isArray(parsed)) {
      paths = parsed
    } else {
      paths = [pathStr]
    }
  } catch (e) {
    paths = Array.isArray(pathStr) ? pathStr : pathStr.split(',')
  }

  fileList.value = paths
    .map((item) => {
      let url = ''
      let name = ''
      if (typeof item === 'string') {
        url = item
        const rawName = url.substring(url.lastIndexOf('/') + 1)
        name = decodeURIComponent(rawName)
      } else if (typeof item === 'object' && item.url) {
        url = item.url
        name = item.name || decodeURIComponent(url.substring(url.lastIndexOf('/') + 1))
      }
      if (!url) return null
      const ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase()
      return { name, url, ext }
    })
    .filter(Boolean)
}

/** 处理预览 */
const handlePreview = async (file: any) => {
  try {
    await openFilePreview(file, {
      previewBase: fileViewBaseUrl.value,
      internalPrefix: internalPrefix.value
    })
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '文件预览失败，请稍后重试')
  }
}

/** 处理下载 */
const handleDownload = async (file: any) => {
  if (!file?.url) return ElMessage.error('文件路径为空，无法下载')
  try {
    await downloadFileByUrl(file.url, file.name || '附件')
  } catch (error) {
    console.error('会议报告单附件下载失败:', error)
    ElMessage.error('附件下载失败，请稍后重试')
  }
}

defineExpose({ open: getInfo, getOpinion, getFormValues })

onMounted(() => {
  getInfo()
})
</script>

<style scoped>
.edit-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}

@media print {
  .edit-toolbar,
  .print-hide-row {
    display: none !important;
  }
}

.oa-container {
  position: relative;
  width: 1040px !important;
  max-width: 100% !important;
  min-height: 1123px !important;
  padding: 40px 45px !important;
  margin: 20px auto !important;
  overflow: visible;
  font-family: SimSun, 'Songti SC', STSong, serif;
  background-color: #fff;
  box-shadow: 0 4px 16px rgb(0 0 0 / 15%) !important;
  box-sizing: border-box !important;
}

.opinion-row-box {
  position: relative;
  width: 100%;
}

.task-date-cell {
  position: relative;
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
}

.opinion-side-actions {
  position: absolute;
  top: 50%;
  left: calc(100% + 72px);
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  transform: translateY(-50%);
}

.nested-side-actions {
  left: calc(100% + 63px);
}

/* 标题样式 */
.doc-title {
  margin-bottom: 24px;
  font-size: 30px;
  font-weight: bold;
  letter-spacing: 2px;
  color: #d71920;
  text-align: center;
}

/* 表格通用样式 */
.oa-table {
  width: 100%;
  font-size: 17px !important;
  border: 2px solid #d71920;
  border-collapse: collapse;
  table-layout: fixed;
}

.oa-table td {
  padding: 18px 14px !important;
  font-size: 17px !important;
  line-height: 1.6 !important;
  color: #000;
  word-wrap: break-word;
  vertical-align: middle;
  border: 1px solid #d71920;
}

/* 左侧 Label 样式 */
.label-cell {
  width: 160px !important;
  font-size: 17px !important;
  font-weight: bold;
  color: #d71920;
  text-align: center;
  background-color: #fffbfc;
  padding: 16px 6px !important;
  box-sizing: border-box !important;
}

/* 高度辅助类 */
.h-row {
  height: 45px;
}

.h-large {
  height: 140px;
  text-align: left;
  vertical-align: top;
}

.h-medium {
  height: 100px;
  text-align: left;
  vertical-align: top;
}

/* 底部签字区域 */
.oa-table td.footer-row {
  height: 36px;
  padding: 6px 12px !important;
  vertical-align: middle;
}

.footer-content {
  display: flex;
  justify-content: flex-end;
  padding-right: 20px;
  gap: 20px;
  color: #444;
  font-size: 16px;
}

.sign-input {
  display: inline-block;
  min-width: 80px;
  text-align: center;
  border-bottom: none;
}

/* === 修复后的嵌套表格样式 (核心修改) === */
.oa-table td.nested-table-container {
  height: 100%;
  padding: 0 !important; /* 强制移除内边距 */
}

.nested-table {
  width: 100%;
  height: 100%;
  margin: 0;
  border: none;
  border-collapse: collapse;
}

/* 强制定义单元格边框 */
.nested-table td,
.sub-header,
.sub-content {
  padding: 5px !important;
  vertical-align: middle;
  border: none; /* 重置 */
  border-right: 1px solid #d71920 !important;
  border-bottom: 1px solid #d71920 !important;
}

/* 移除最后一行和最后一列的多余边框 */
.nested-table tr:last-child td,
.nested-table tr:last-child .sub-content {
  border-bottom: none !important;
}

.nested-table tr td:last-child,
.nested-table tr .sub-header:last-child,
.nested-table tr .sub-content:last-child {
  border-right: none !important;
}

/* 子表头样式 */
.sub-header {
  height: 36px;
  font-size: 16px;
  color: #000;
  text-align: center;
  background-color: transparent;
}

.sub-content {
  height: 60px;
  vertical-align: top;
}

/* 简单的富文本样式重置，防止内容溢出 */
.editor-content-view {
  overflow-wrap: break-word;
  word-break: break-all;

  :deep(img) {
    max-width: 100%;
  }
}

.preview-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.unsupported-preview {
  color: #909399;
  text-align: center;

  p {
    margin-top: 10px;
  }
}

/* 输入框样式适配（保留边框与收文一致） */
:deep(.el-textarea__inner) {
  font-family: SimSun, 'Songti SC', STSong, serif !important;
  font-size: 16px !important;
  resize: none;
}

:deep(.el-input__inner) {
  font-family: SimSun, 'Songti SC', STSong, serif !important;
  font-size: 16px !important;
}
</style>
