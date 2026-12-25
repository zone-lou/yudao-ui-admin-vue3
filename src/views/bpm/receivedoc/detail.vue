<template>
  <div id="printDivTag">
    <div class="oa-container">
      <TaskCommentAttachments
        ref="taskAttachmentsRef"
        doc-type="RECEIVE_DOC"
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
          v-if="canEditReceiveInfo"
          type="primary"
          size="small"
          @click="handleEditReceiveInfo"
          >修改收文信息</el-button
        >
      </div>
      <div class="doc-title">义乌市自然资源和规划局收文阅办单</div>

      <div class="meta-info">
        <span
          >收文号：<span class="meta-input">{{ detailData.receiveDocNumber }}</span></span
        >
        <span
          >收文日期：<span class="meta-input">{{ formatDate(detailData.receiveTime) }}</span></span
        >
        <span>
          紧急程度：
          <span class="meta-input">
            <dict-tag
              v-if="detailData.urgencyDegree != null"
              :type="DICT_TYPE.BPM_EMERGENCY_DEGREE"
              :value="detailData.urgencyDegree"
            />
          </span>
        </span>
      </div>

      <table class="oa-table">
        <colgroup>
          <col style="width: 160px" />
          <col />
          <col style="width: 160px" />
          <col style="width: 20%" />
        </colgroup>
        <tbody>
          <tr>
            <td colspan="4" style="padding: 0 !important">
              <div class="flex w-full" style="min-height: 58px">
                <!-- 左侧 50%：来文机关 -->
                <div class="flex items-stretch" style="width: 50%; border-right: 1px solid #d71920">
                  <div
                    class="label-cell flex items-center justify-center shrink-0"
                    style="width: 160px; border-right: 1px solid #d71920"
                  >
                    来文机关
                  </div>
                  <div class="data-text flex items-center flex-1" style="padding: 18px 14px">
                    <span>{{ detailData.sendDept }}</span>
                  </div>
                </div>

                <!-- 右侧 50%：来文号 -->
                <div class="flex items-stretch" style="width: 50%">
                  <div
                    class="label-cell flex items-center justify-center shrink-0"
                    style="width: 160px; border-right: 1px solid #d71920"
                  >
                    来文号
                  </div>
                  <div class="data-text flex items-center flex-1" style="padding: 18px 14px">
                    <span>{{ formatSendDocNumber(detailData.sendDocNumber) }}</span>
                  </div>
                </div>
              </div>
            </td>
          </tr>

          <tr>
            <td class="label-cell">标 题</td>
            <td colspan="3" class="data-text" style="font-weight: bold">
              {{ detailData.subject }}
            </td>
          </tr>

          <!-- 附件列表行 (始终显示，无附件显示暂无) -->
          <tr class="print-hide-row">
            <td class="label-cell">收文附件</td>
            <td colspan="3" class="data-text">
              <div v-if="fileList.length > 0">
                <div v-for="(file, index) in fileList" :key="index" style="margin-bottom: 5px">
                  <span class="link-type cursor-pointer" @click="handlePreview(file)">{{
                    file.name
                  }}</span>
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
              <div v-else class="text-gray-400">无</div>
            </td>
          </tr>

          <!-- 拟办意见 -->
          <tr>
            <td class="label-cell" rowspan="2">拟办意见</td>
            <td colspan="3" class="h-80 data-text">
              <div
                v-if="isEditable('拟办') || isEditable('发起')"
                class="w-full h-full print-hide-row"
              >
                <el-input
                  v-model="currentOpinion"
                  @dblclick="commentTemplatePickerRef?.open()"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入拟办意见"
                  class="w-full h-full"
                  style="border: none"
                />
              </div>
              <div v-else>
                <div v-for="(info, index) in ensureMinRows(nibanList, 3)" :key="index">
                  {{ info.comment }}
                </div>
              </div>
            </td>
          </tr>
          <tr>
            <td colspan="3" class="signature-row">
              <div class="flex items-center">
                <span style="margin-right: 5px">办理人：</span>
                <span class="data-text" style="display: inline-block; min-width: 60px">
                  {{ nibanList.length > 0 ? nibanList[0].assigneeUser?.nickname : '' }}
                </span>
                <span style="margin-left: 15px">办理日期：</span>
                <span class="data-text" style="display: inline-block; min-width: 80px">
                  {{ nibanList.length > 0 ? formatDate(nibanList[0].endTime) : '' }}
                </span>
              </div>
            </td>
          </tr>

          <!-- 局长批示 -->
          <tr>
            <td class="label-cell" rowspan="2">局长批示</td>
            <td colspan="3" class="h-80 data-text">
              <div
                v-if="isEditable('局长') || isEditable('主要领导')"
                class="w-full h-full print-hide-row"
              >
                <el-input
                  v-model="currentOpinion"
                  @dblclick="commentTemplatePickerRef?.open()"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入局长批示"
                  class="w-full h-full"
                />
              </div>
              <div v-else>
                <div
                  v-for="(info, index) in ensureMinRows(directorList, 3)"
                  :key="index"
                  class="mb-5px"
                >
                  <div>{{ info.comment }}</div>
                </div>
              </div>
            </td>
          </tr>
          <tr>
            <td colspan="3" class="signature-row">
              <div class="flex items-center">
                <span style="margin-right: 5px">办理人：</span>
                <span class="data-text" style="display: inline-block; min-width: 60px">
                  {{
                    directorList.length > 0
                      ? directorList[directorList.length - 1].assigneeUser?.nickname
                      : ''
                  }}
                </span>
                <span style="margin-left: 15px">办理日期：</span>
                <span class="data-text" style="display: inline-block; min-width: 80px">
                  {{
                    directorList.length > 0
                      ? formatDate(directorList[directorList.length - 1].endTime)
                      : ''
                  }}
                </span>
              </div>
            </td>
          </tr>

          <!-- 监督监管 -->
          <tr>
            <td class="label-cell">监督监管</td>
            <td colspan="3" style="padding: 4px">
              <div class="compact-row">
                <div class="check-item">
                  <span class="checkbox-mock">{{
                    detailData.zhubandate || detailData.xiebandate ? '✔' : ''
                  }}</span>
                  <span>进行监督监管</span>
                </div>

                <div class="check-item">
                  <span>主办科室办结日期：</span>
                  <span class="date-text data-text">{{ formatDate(detailData.zhubandate) }}</span>
                </div>

                <div class="check-item">
                  <span>协办科室办结日期：</span>
                  <span class="date-text data-text">{{ formatDate(detailData.xiebandate) }}</span>
                </div>
              </div>
            </td>
          </tr>

          <!-- 办件办理情况 -->
          <tr>
            <td class="label-cell">办件办理情况</td>
            <td colspan="3" class="h-80 data-text">
              <div
                v-for="(info, index) in ensureMinRows(otherOpinionList, 3)"
                :key="index"
                class="mb-5px"
              >
                <div class="opinion-row-box">
                  <span class="font-bold" v-if="info.name">【{{ info.name }}】</span>
                  <span
                    v-if="(info.name || '').includes('主办')"
                    style="margin-right: 4px; font-weight: bold; color: red"
                    >*</span
                  >
                  <span v-if="info.assigneeUser">{{ info.assigneeUser?.nickname }}:</span>
                  {{ info.comment }}
                  <span class="text-sm text-gray-400 ml-2" v-if="info.endTime">{{
                    formatDate(info.endTime)
                  }}</span>
                  <div
                    v-if="getRowAttachCount(info) > 0"
                    class="opinion-side-actions print-hide-row"
                  >
                    <el-button
                      type="primary"
                      size="small"
                      @click="showRowAttachments(info)"
                    >
                      附件({{ getRowAttachCount(info) }})
                    </el-button>
                  </div>
                </div>
              </div>
            </td>
          </tr>
          <!-- 分管领导批示 -->
          <tr>
            <td class="label-cell">分管领导批示</td>
            <td colspan="2" class="center-text label-cell" style="background: none">意 见</td>
            <td class="center-text label-cell" style="background: none">日 期</td>
          </tr>
          <tr v-if="isEditable('分管领导') || isEditable('局领导')" class="print-hide-row">
            <td class="center-text data-text" style="height: 50px">
              {{ userStore.getUser.nickname }}
            </td>
            <td colspan="2" class="data-text" style="padding: 4px 8px; text-align: left">
              <el-input
                v-model="currentOpinion"
                @dblclick="commentTemplatePickerRef?.open()"
                type="textarea"
                :rows="2"
                placeholder="请输入您的意见"
              />
            </td>
            <td class="center-text data-text">
              <div class="task-date-cell">
                <span>{{ formatDate(new Date()) }}</span>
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
          <tr
            v-for="(info, index) in ensureMinRows(
              deputyLeaderList,
              isEditable('分管领导') || isEditable('局领导') ? 0 : 3
            )"
            :key="'deputy-' + index"
          >
            <td class="center-text data-text" style="height: 50px">
              {{ info.assigneeUser?.nickname || info.name || '' }}
            </td>
            <td colspan="2" class="data-text" style="padding: 4px 8px; text-align: left">
              {{ info.comment }}
            </td>
            <td class="center-text data-text">
              <div class="task-date-cell">
                <span>{{ formatDate(info.endTime) }}</span>
                <div
                  v-if="getRowAttachCount(info) > 0"
                  class="opinion-side-actions print-hide-row"
                >
                  <el-button
                    type="primary"
                    size="small"
                    @click="showRowAttachments(info)"
                  >
                    附件({{ getRowAttachCount(info) }})
                  </el-button>
                </div>
              </div>
            </td>
          </tr>

          <!-- 阅办者 -->
          <tr>
            <td class="label-cell">阅办者</td>
            <td colspan="2" class="center-text label-cell" style="background: none">意 见</td>
            <td class="center-text label-cell" style="background: none">日 期</td>
          </tr>
          <tr
            v-if="
              isEditable('阅办') ||
              isEditable('全局阅') ||
              isEditable('科室') ||
              isEditable('办公室转发') ||
              isEditable('办公室确认') ||
              isEditable('主办') ||
              isEditable('协办')
            "
            class="print-hide-row"
          >
            <td class="center-text data-text" style="height: 50px">
              {{ userStore.getUser.nickname }}
            </td>
            <td colspan="2" class="data-text" style="padding: 4px 8px; text-align: left">
              <el-input
                v-model="currentOpinion"
                @dblclick="commentTemplatePickerRef?.open()"
                type="textarea"
                :rows="2"
                placeholder="请输入您的意见"
              />
            </td>
            <td class="center-text data-text">
              <div class="task-date-cell">
                <span>{{ formatDate(new Date()) }}</span>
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
          <tr
            v-for="(info, index) in ensureMinRows(
              readerList,
              isEditable('阅办') ||
                isEditable('全局阅') ||
                isEditable('科室') ||
                isEditable('办公室转发') ||
                isEditable('办公室确认') ||
                isEditable('主办') ||
                isEditable('协办')
                ? 0
                : 3
            )"
            :key="'reader-' + index"
          >
            <td class="center-text data-text" style="height: 50px">
              <span
                v-if="(info.name || '').includes('主办')"
                style="margin-right: 4px; font-weight: bold; color: red"
                >*</span
              >
              {{ info.assigneeUser?.nickname || info.name || '' }}
            </td>
            <td colspan="2" class="data-text" style="padding: 4px 8px; text-align: left">
              {{ info.comment }}
            </td>
            <td class="center-text data-text">
              <div class="task-date-cell">
                <span>{{ formatDate(info.endTime) }}</span>
                <div
                  v-if="getRowAttachCount(info) > 0"
                  class="opinion-side-actions print-hide-row"
                >
                  <el-button
                    type="primary"
                    size="small"
                    @click="showRowAttachments(info)"
                  >
                    附件({{ getRowAttachCount(info) }})
                  </el-button>
                </div>
              </div>
            </td>
          </tr>
          <!-- 领导意见 -->
          <tr>
            <td class="label-cell">领导意见</td>
            <td colspan="2" class="center-text label-cell" style="background: none">意 见</td>
            <td class="center-text label-cell" style="background: none">日 期</td>
          </tr>
          <tr v-if="isEditable('领导意见')" class="print-hide-row">
            <td class="center-text data-text" style="height: 50px">
              {{ userStore.getUser.nickname }}
            </td>
            <td colspan="2" class="data-text" style="padding: 4px 8px; text-align: left">
              <el-input
                v-model="currentOpinion"
                @dblclick="commentTemplatePickerRef?.open()"
                type="textarea"
                :rows="2"
                placeholder="请输入领导意见"
              />
            </td>
            <td class="center-text data-text">
              <div class="task-date-cell">
                <span>{{ formatDate(new Date()) }}</span>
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
          <tr
            v-for="(info, index) in ensureMinRows(
              leaderOpinionList,
              isEditable('领导意见') ? 0 : 3
            )"
            :key="'leader-' + index"
          >
            <td class="center-text data-text" style="height: 50px">
              {{ info.assigneeUser?.nickname || info.name || '' }}
            </td>
            <td colspan="2" class="data-text" style="padding: 4px 8px; text-align: left">
              {{ info.comment }}
            </td>
            <td class="center-text data-text">
              <div class="task-date-cell">
                <span>{{ formatDate(info.endTime) }}</span>
                <div
                  v-if="getRowAttachCount(info) > 0"
                  class="opinion-side-actions print-hide-row"
                >
                  <el-button
                    type="primary"
                    size="small"
                    @click="showRowAttachments(info)"
                  >
                    附件({{ getRowAttachCount(info) }})
                  </el-button>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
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
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict'
import * as ReceiveDocApi from '@/api/bpm/receivedoc'
import { dateUtil } from '@/utils/dateUtil'
import { openFilePreview } from '@/utils/filePreview'
import { propTypes } from '@/utils/propTypes'
import { useUserStore } from '@/store/modules/user'
import * as ConfigApi from '@/api/infra/config'
import { useRouter } from 'vue-router'
import { downloadFileByUrl } from '@/utils/fileDownload'

defineOptions({ name: 'BpmReceiveDocDetail' })
const userStore = useUserStore()

// 注入任务信息
const props = defineProps({
  id: propTypes.oneOfType([Number, String]).def(undefined),
  processInstance: propTypes.object.def({}),
  activityNodes: propTypes.array.def([]),
  attachments: propTypes.array.def([]),
  historyMode: propTypes.bool.def(false),
  taskId: propTypes.string.def(undefined), // 当前任务ID
  currentNode: propTypes.object.def({}) // 当前节点信息
})

const { query } = useRoute()
const router = useRouter()
const message = useMessage()

const detailLoading = ref(false)
const detailData = ref({
  receiveDocNumber: '',
  sendDocNumber: '',
  sendDept: '',
  receiveTime: undefined,
  subject: '',
  urgencyDegree: undefined,
  docClass: undefined,
  docSecondClass: undefined,
  zhubandate: undefined,
  xiebandate: undefined,
  attachFilePath: '',
  remark: '',
  issupervise: false
})
const fileList = ref<any[]>([])
const commentTemplatePickerRef = ref<InstanceType<typeof CommentTemplatePicker>>()
const taskAttachmentsRef = ref<InstanceType<typeof TaskCommentAttachments>>()
const currentOpinion = useTaskOpinionDraft(() => props.taskId, () => props.activityNodes || []) // 当前正在填写的办理意见
const fileViewBaseUrl = ref('')
const RECEIVE_REGISTER_TASK_ID = 'Activity_04ykbd0'
const RECEIVE_UPLOAD_NODE_IDS = new Set([
  'Activity_1bm8630', // 局领导批示/分管领导批示
  'Activity_1cex8tj', // 主办科室
  'Activity_1hm504n', // 全局阅
  'Activity_093fgmu', // 全局阅
  'Activity_06khbtu' // 领导意见
])
const RECEIVE_NO_UPLOAD_NODE_IDS = new Set([
  RECEIVE_REGISTER_TASK_ID, // 来文登记
  'Activity_1m15g69', // 主任拟办
  'Activity_1iehl4q' // 局长批示
])
const EDITABLE_OPINION_KEYS = [
  '拟办',
  '发起',
  '局长',
  '主要领导',
  '领导意见',
  '分管领导',
  '局领导',
  '阅办',
  '全局阅',
  '科室',
  '办公室转发',
  '办公室确认',
  '主办',
  '协办'
]

// 审批意见分类
const nibanList = ref<any[]>([]) // 拟办
const directorList = ref<any[]>([]) // 局长
const deputyLeaderList = ref<any[]>([]) // 分管领导
const leaderOpinionList = ref<any[]>([]) // 领导意见
const readerList = ref<any[]>([]) // 阅办者
const otherOpinionList = ref<any[]>([]) // 其他

/** 判断当前节点是否可编辑 */
const isEditable = (keyword: string) => {
  // 如果没有任务ID，说明不在办理中，只读
  if (!props.taskId) return false
  const nodeName = props.currentNode?.name || ''
  return nodeName.indexOf(keyword) !== -1
}

const isReceiveRegisterNode = computed(() => {
  const nodeName = props.currentNode?.name || ''
  return (
    props.currentNode?.id === RECEIVE_REGISTER_TASK_ID ||
    nodeName.includes('收文登记') ||
    nodeName.includes('来文登记')
  )
})

const canEditReceiveInfo = computed(() => Boolean(props.taskId && isReceiveRegisterNode.value))
const hasEditableOpinion = computed(() => EDITABLE_OPINION_KEYS.some((key) => isEditable(key)))
const currentDocId = computed(() => {
  const loadedId = Number((detailData.value as any)?.id)
  if (Number.isSafeInteger(loadedId) && loadedId > 0) return loadedId
  const fallbackId = Number(props.id || query.id)
  return Number.isSafeInteger(fallbackId) && fallbackId > 0 ? fallbackId : undefined
})
const canUploadTaskAttach = computed(() => {
  if (props.historyMode || !props.taskId) return false
  const nodeId = String(props.currentNode?.id || '')
  const nodeName = String(props.currentNode?.name || '')
  if (RECEIVE_NO_UPLOAD_NODE_IDS.has(nodeId)) return false
  if (
    nodeName.includes('收文登记') ||
    nodeName.includes('来文登记') ||
    nodeName.includes('拟办') ||
    nodeName.includes('发起') ||
    (nodeName.includes('局长') && !nodeName.includes('分管')) ||
    nodeName.includes('主要领导') ||
    nodeName.includes('办公室转发') ||
    nodeName.includes('办公室确认')
  ) {
    return false
  }
  if (RECEIVE_UPLOAD_NODE_IDS.has(nodeId)) return true
  return ['分管领导', '局领导', '主办', '协办', '全局阅', '阅办', '科室', '领导意见'].some(
    (keyword) => nodeName.includes(keyword)
  )
})
const showEditToolbar = computed(() => canEditReceiveInfo.value || hasEditableOpinion.value)
const handleTaskUpload = (options: any) => taskAttachmentsRef.value?.upload(options)
const isTaskUploading = computed(() => (taskAttachmentsRef.value?.uploading || 0) > 0)
const activeAttachTaskIds = computed(() =>
  collectActiveTaskAttachmentIds(props.activityNodes, props.taskId)
)
const getActiveAttachCount = () => taskAttachmentsRef.value?.count(activeAttachTaskIds.value) || 0
const showActiveAttachments = () => taskAttachmentsRef.value?.show(activeAttachTaskIds.value)
const getRowAttachCount = (info: any) =>
  info?.isPlaceholder
    ? 0
    : taskAttachmentsRef.value?.count(info?.attachmentTaskIds || info?.taskId) || 0
const showRowAttachments = (info: any) =>
  taskAttachmentsRef.value?.show(info?.attachmentTaskIds || info?.taskId)

const handleEditReceiveInfo = () => {
  const queryId = props.id || query.id
  if (!queryId) return
  router.push({
    name: 'OAReceiveDocCreate',
    query: {
      id: queryId,
      returnProcessInstanceId: query.id,
      returnTaskId: props.taskId
    }
  })
}

/** 暴露给父组件的方法：获取当前填写的意见 */
const getOpinion = () => {
  taskAttachmentsRef.value?.validateUploading()
  if (isReceiveRegisterNode.value) {
    return undefined
  }
  return currentOpinion.value
}

const getFormValues = async () => {
  taskAttachmentsRef.value?.validateUploading()
  return {}
}

/** 确保列表至少有 minRows 行空数据 */
const ensureMinRows = (list: any[], minRows: number) => {
  const res = [...list]
  if (res.length < minRows) {
    const emptyCount = minRows - res.length
    for (let i = 0; i < emptyCount; i++) {
      res.push({ comment: '', isPlaceholder: true })
    }
  }
  return res
}

const internalPrefix = ref('') // 内网地址前缀

/** 获取详情 */
const getInfo = async () => {
  const queryId = props.id || query.id
  if (!queryId) {
    return
  }
  detailLoading.value = true
  try {
    fileViewBaseUrl.value = await ConfigApi.getConfigKey('url.fileview.address')
    internalPrefix.value = await ConfigApi.getConfigKey('url.internal.prefix')
    const data = await ReceiveDocApi.ReceiveDocApi.getReceiveDoc(Number(queryId))
    if (!data) {
      message.error('未找到相关收文详情')
      detailLoading.value = false
      return
    }
    detailData.value = data

    // 从子表加载附件（流程前后都能正确获取）
    const attachList = props.historyMode
      ? props.attachments
      : await ReceiveDocApi.ReceiveDocApi.getReceiveDocXmGuid(Number(queryId))
    if (attachList && attachList.length > 0) {
      fileList.value = attachList.map((item) => ({
        name: item.attachFileName || item.fileName || item.filename,
        url: item.fileUrl || item.filePath || item.filepath,
        id: item.attachFileId
      }))
    } else {
      fileList.value = []
    }

    // 处理审批意见
    processActivityNodes()
  } finally {
    detailLoading.value = false
  }
}

const AUTO_REGISTER_REASONS = new Set(['系统自动完成来文登记', '提交业务表单并完成登记'])

/** 分类处理办理节点意见 */
const processActivityNodes = () => {
  // 清空
  nibanList.value = []
  directorList.value = []
  deputyLeaderList.value = []
  leaderOpinionList.value = []
  readerList.value = []
  otherOpinionList.value = []

  // 只隐藏明确被恢复任务替代的原意见，其他来源派给同一人的任务分别展示。
  const opinionTasks = selectOpinionTasks(props.activityNodes)

  opinionTasks.forEach(({ node, task }) => {
    if (AUTO_REGISTER_REASONS.has(task.reason)) {
      return
    }
    // 状态 1 为处理中，2 为通过/结束
    if (task.status === 1) {
      // 处理中的任务不展示在历史记录中
      return
    }

    // 取消、退回等流转原因不作为阅办单的正式办理意见。
    if (task.status != null && task.status !== 2) return

    const attachmentTaskIds = collectTaskAttachmentIds(props.activityNodes, task, node.id)
    const hasTaskAttach = (taskAttachmentsRef.value?.count(attachmentTaskIds) || 0) > 0
    if (task.reason || hasTaskAttach) {
      const name = node.name || ''
      if (name.includes('收文登记') || name.includes('来文登记')) {
        return
      }
      const info = {
        name: name,
        comment: task.reason ? formatTaskOpinion(task.reason) : '',
        assigneeUser: task.assigneeUser,
        endTime: node.endTime || task.endTime, // 优先使用节点的结束时间，或者任务的结束时间
        taskId: String(task.id || ''),
        attachmentTaskIds
      }

      if (name.includes('拟办') || name.includes('发起')) {
        nibanList.value.push(info)
      } else if (name.includes('局长') || name.includes('主要领导')) {
        directorList.value.push(info)
      } else if (name.includes('分管领导') || name.includes('局领导')) {
        deputyLeaderList.value.push(info)
      } else if (name.includes('领导意见')) {
        leaderOpinionList.value.push(info)
      } else if (
        name.includes('阅办') ||
        name.includes('全局阅') ||
        name.includes('全局阅批') ||
        name.includes('全局阅审批') ||
        name.includes('全局传阅') ||
        name.includes('科室') ||
        name.includes('办公室转发') ||
        name.includes('办公室确认') ||
        name.includes('主办') ||
        name.includes('协办')
      ) {
        readerList.value.push(info)
      } else {
        otherOpinionList.value.push(info)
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

const formatSendDocNumber = (val: any) => {
  if (val === undefined || val === null || val === '') return val
  const strVal = String(val)
  if (/^\d+$/.test(strVal)) {
    const dicts = getStrDictOptions(DICT_TYPE.BPM_DOC_NUM_TYPE)
    const dict = dicts.find((d) => String(d.value) === strVal)
    if (dict) {
      const year = new Date().getFullYear()
      return `${dict.label}[${year}]号`
    }
  }
  return val
}

const formatDate = (val: any) => {
  if (!val) return ''
  return dateUtil(val).format('YYYY-MM-DD HH:mm')
}

const handlePreview = async (file: any) => {
  try {
    await openFilePreview(file, {
      previewBase: fileViewBaseUrl.value,
      internalPrefix: internalPrefix.value
    })
  } catch (error) {
    message.error(error instanceof Error ? error.message : '文件预览失败，请稍后重试')
  }
}

const handleDownload = async (file: any) => {
  if (!file?.url) return message.error('文件路径为空，无法下载')
  try {
    await downloadFileByUrl(file.url, file.name || '附件')
  } catch (error) {
    console.error('收文附件下载失败:', error)
    message.error('附件下载失败，请稍后重试')
  }
}

defineExpose({ open: getInfo, getOpinion, getFormValues })

onMounted(() => {
  getInfo()
})

</script>

<style scoped>
@media print {
  .print-hide-row {
    display: none !important;
  }

  /* stylelint-disable-next-line selector-id-pattern */
  #printDivTag .oa-container {
    width: 100% !important;
    min-height: auto !important;
    padding: 0 !important;
    margin: 0 !important;
    box-shadow: none !important;
  }
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .oa-container {
  position: relative;
  width: 1040px !important; /* 参照A4纸宽度微调放大 */
  max-width: 100% !important;
  min-height: 1123px !important; /* 参照A4高度比例 */
  padding: 40px 45px !important; /* 适当减小左右留白，扩充表格实际可用宽度 */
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

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .doc-title {
  margin-bottom: 24px;
  font-size: 30px;
  font-weight: bold;
  letter-spacing: 2px;
  color: #d71920;
  text-align: center;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .edit-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .meta-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 16px;
  color: #333;
  align-items: center;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .meta-input {
  display: inline-block;
  min-width: 80px;
  padding: 0 5px;
  font-family: SimSun, 'Songti SC', STSong, serif;
  font-size: 17px !important;
  color: #000;
  text-align: left;
  text-decoration: none !important;
  border-bottom: none !important;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .data-text {
  font-family: SimSun, 'Songti SC', STSong, serif;
  font-size: 17px !important; /* 稍微增大字体 */
  color: #000;
  word-break: break-all;
  border-bottom: none !important;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .oa-table {
  width: 100%;
  border: 2px solid #d71920;
  border-collapse: collapse;
  table-layout: fixed;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .oa-table td {
  padding: 18px 14px !important; /* 增大单元格上下左右内边距，使单行行高与留白更充裕 */
  font-size: 17px !important;
  line-height: 1.6 !important;
  color: #000;
  vertical-align: middle;
  border: 1px solid #d71920;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .label-cell {
  width: 160px !important; /* 标签单元格加宽适配17px字体及长标题 */
  font-size: 17px !important;
  font-weight: bold;

  /* color: #d71920; */
  text-align: center;
  white-space: nowrap;
  background-color: #fffbfc;
  padding: 16px 6px !important;
  box-sizing: border-box !important;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .compact-row {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: flex-start;
  gap: 15px;
  flex-wrap: wrap;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .check-item {
  display: flex;
  align-items: center;
  white-space: nowrap;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .checkbox-mock {
  position: relative;
  top: -1px;
  display: inline-flex;
  width: 14px;
  height: 14px;
  margin-right: 4px;
  font-size: 14px;
  font-weight: bold;
  line-height: 1;
  vertical-align: middle;
  border: 1px solid #000;
  align-items: center;
  justify-content: center;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .date-text {
  display: inline-block;
  min-width: 60px;
  padding: 0 2px;
  text-align: center;
  text-decoration: none !important;
  border-bottom: none !important;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .h-80 {
  height: 120px; /* 从100增高到120 */
  vertical-align: top;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .h-40 {
  height: 55px;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .h-35 {
  height: 50px;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .center-text {
  text-align: center;
}

/* stylelint-disable-next-line selector-id-pattern */
#printDivTag .signature-row {
  height: 36px;
  padding-top: 4px;
  font-size: 16px;
  color: #333;
  vertical-align: bottom;
}

:deep(.el-textarea__inner) {
  font-family: SimSun, 'Songti SC', STSong, serif;
  font-size: 16px;
}

/* --- 放入字典中的样式 (Style in Dictionary) --- */
</style>
