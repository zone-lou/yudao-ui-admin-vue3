<template>
  <el-row :gutter="embedded ? 0 : 20" :class="{ 'embedded-create': embedded }">
    <el-col :span="24">
      <ContentWrap
        :title="embedded ? '' : isEditMode ? '修改行政诉讼' : '行政诉讼申请信息'"
        v-loading="formLoading"
      >
        <template v-if="!embedded" #header>
          <el-button
            v-if="!isEditMode"
            type="primary"
            @click="handleSendClick"
            :loading="formLoading"
          >
            <Icon icon="ep:promotion" class="mr-5px" /> 发送
          </el-button>
          <el-button type="success" @click="handleSave" :loading="formLoading">
            <Icon icon="ep:document-checked" class="mr-5px" />
            {{ isEditMode ? '保存修改' : '保存' }}
          </el-button>
          <BpmOperationGuide
            :scene-keys="[`process.${processDefineKey}.create`, 'process.default.create']"
            button-text="新建操作说明"
          />
        </template>

        <el-tabs v-model="activeTab" class="custom-tabs">
          <el-tab-pane label="表单信息" name="form">
            <el-form
              ref="formRef"
              :model="formData"
              :rules="formRules"
              label-width="120px"
              v-loading="formLoading"
            >
              <div class="form-section">
                <h3 class="section-title">基本信息</h3>
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="文号" prop="swWh">
                      <el-input v-model="formData.swWh" placeholder="请输入文号" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="来文机关" prop="swJg">
                      <el-select
                        v-model="formData.swJg"
                        placeholder="请输入或选择来文机关"
                        filterable
                        allow-create
                        default-first-option
                        style="width: 100%"
                      >
                        <el-option
                          v-for="dict in getDictOptions(DICT_TYPE.BPM_INCOMING_AUTHORITY_XZSS)"
                          :key="dict.value"
                          :label="dict.label"
                          :value="dict.value"
                        />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="收文日期" prop="swRq">
                      <el-date-picker
                        v-model="formData.swRq"
                        type="datetime"
                        value-format="x"
                        format="YYYY-MM-DD HH:mm"
                        placeholder="选择收文日期"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="8">
                    <el-form-item label="原告" prop="sqr">
                      <el-input v-model="formData.sqr" placeholder="请输入原告" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="被告" prop="bsqr">
                      <el-input v-model="formData.bsqr" placeholder="请输入被告" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="第三人" prop="dsr">
                      <el-input v-model="formData.dsr" placeholder="请输入第三人" />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="8">
                    <el-form-item label="上诉人" prop="ssr">
                      <el-input v-model="formData.ssr" placeholder="请输入上诉人" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="被上诉人" prop="bssr">
                      <el-input v-model="formData.bssr" placeholder="请输入被上诉人" />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="8">
                    <el-form-item label="再审申请人" prop="zssqr">
                      <el-input v-model="formData.zssqr" placeholder="请输入再审申请人" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="再审被申请人" prop="zsbsqr">
                      <el-input v-model="formData.zsbsqr" placeholder="请输入再审被申请人" />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="8">
                    <el-form-item label="诉讼阶段" prop="ssLx">
                      <el-radio-group v-model="formData.ssLx">
                        <el-radio
                          v-for="dict in getDictOptions(
                            DICT_TYPE.BPM_ADMINISTRATIVE_LITIGATION_STAGE
                          )"
                          :key="dict.value"
                          :label="dict.value"
                        >
                          {{ dict.label }}
                        </el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                  <el-col :span="16">
                    <el-form-item label="土地坐落" prop="tdZl">
                      <div class="flex w-full gap-2">
                        <el-select
                          v-model="tdZlPart1"
                          placeholder="镇街"
                          style="width: 200px"
                          filterable
                          allow-create
                          clearable
                          @change="handleTdZlChange"
                        >
                          <el-option
                            v-for="dict in getDictOptions(DICT_TYPE.BPM_LOCATION_STREET)"
                            :key="dict.value"
                            :label="dict.label"
                            :value="dict.label"
                          />
                        </el-select>
                        <el-input
                          v-model="tdZlPart2"
                          placeholder="请输入具体坐落详情"
                          @input="handleTdZlChange"
                        />
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="8">
                    <el-form-item label="复议案号" prop="fyAh">
                      <el-input v-model="formData.fyAh" placeholder="请输入复议案号">
                        <template #append>
                          <el-button @click="openFySelect">选择</el-button>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="前一审案号" prop="ssAh">
                      <el-input v-model="formData.ssAh" placeholder="请输入前一审案号">
                        <template #append>
                          <el-button @click="openSsSelect">选择</el-button>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="后一审案号" prop="ssAh">
                      <el-input placeholder="自动获取后一审案号" />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-form-item label="案件类别" prop="lb1">
                  <el-radio-group v-model="formData.lb1">
                    <el-radio
                      v-for="dict in getDictOptions(DICT_TYPE.BPM_XZSS_CLASS1)"
                      :key="dict.value"
                      :label="dict.value"
                    >
                      {{ dict.label }}
                    </el-radio>
                  </el-radio-group>
                </el-form-item>

                <el-form-item label="案件分类" prop="lb2">
                  <el-radio-group v-model="formData.lb2">
                    <el-radio
                      v-for="dict in getDictOptions(DICT_TYPE.BPM_XZSS_CLASS2)"
                      :key="dict.value"
                      :label="dict.value"
                    >
                      {{ dict.label }}
                    </el-radio>
                  </el-radio-group>
                </el-form-item>

                <el-form-item label="涉及事项" prop="lb3">
                  <el-radio-group v-model="formData.lb3">
                    <el-radio
                      v-for="dict in getDictOptions(DICT_TYPE.BPM_XZSS_CLASS3)"
                      :key="dict.value"
                      :label="dict.value"
                    >
                      {{ dict.label }}
                    </el-radio>
                  </el-radio-group>
                </el-form-item>

                <el-form-item label="案件类型" prop="lb4">
                  <el-radio-group v-model="formData.lb4">
                    <el-radio
                      v-for="dict in getDictOptions(DICT_TYPE.BPM_XZSS_CLASS4)"
                      :key="dict.value"
                      :label="dict.value"
                    >
                      {{ dict.label }}
                    </el-radio>
                  </el-radio-group>
                </el-form-item>

                <el-form-item label="诉讼类别" prop="lb5">
                  <el-radio-group v-model="formData.lb5">
                    <el-radio
                      v-for="dict in getDictOptions(DICT_TYPE.BPM_XZSS_CLASS5)"
                      :key="dict.value"
                      :label="dict.value"
                    >
                      {{ dict.label }}
                    </el-radio>
                  </el-radio-group>
                </el-form-item>

                <el-form-item label="诉讼请求" prop="ssNr">
                  <el-input
                    v-model="formData.ssNr"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入诉讼请求"
                  />
                </el-form-item>

                <el-form-item label="复议附件" prop="attachFilePath">
                  <UploadFile
                    v-model="formData.attachFilePath"
                    ref="uploadFileRef"
                    :upload-api="uploadReturnInfo"
                  />
                </el-form-item>
              </div>

              <div class="form-section">
                <h3 class="section-title">其他信息</h3>

                <el-row>
                  <el-col :span="8">
                    <el-form-item label="承办人" prop="cbr">
                      <el-input v-model="formData.cbr" placeholder="请输入承办人" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="承办日期" prop="cbRq">
                      <el-date-picker
                        v-model="formData.cbRq"
                        type="date"
                        value-format="x"
                        placeholder="选择承办日期"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="送法院机关日期" prop="sfyjgRq">
                      <el-date-picker
                        v-model="formData.sfyjgRq"
                        type="date"
                        value-format="x"
                        placeholder="选择送法院机关日期"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="8">
                    <el-form-item label="开庭日期" prop="xzssKz.ktRq">
                      <el-date-picker
                        v-model="formData.xzssKz.ktRq"
                        type="date"
                        value-format="x"
                        placeholder="选择开庭日期"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="判决结果" prop="xzssKz.pjJg">
                      <el-input v-model="formData.xzssKz.pjJg" placeholder="请输入判决结果" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="裁定结果" prop="xzssKz.cdJg">
                      <el-input v-model="formData.xzssKz.cdJg" placeholder="请输入裁定结果" />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="8">
                    <el-form-item label="裁定判决日期" prop="xzssKz.cdpjRq">
                      <el-date-picker
                        v-model="formData.xzssKz.cdpjRq"
                        type="date"
                        value-format="x"
                        placeholder="选择裁定判决日期"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-form-item label="执行情况" prop="xzssKz.zxQk">
                  <el-input
                    v-model="formData.xzssKz.zxQk"
                    placeholder="请输入执行情况"
                    type="textarea"
                  />
                </el-form-item>

                <el-row>
                  <el-col :span="8">
                    <el-form-item label="是否装订" prop="xzssKz.zdQk">
                      <el-select
                        v-model="formData.xzssKz.zdQk"
                        placeholder="请选择"
                        style="width: 100%"
                      >
                        <el-option label="是" :value="1" />
                        <el-option label="否" :value="0" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="装订人" prop="xzssKz.zdr">
                      <el-input v-model="formData.xzssKz.zdr" placeholder="请输入装订人" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="装订日期" prop="xzssKz.zdRq">
                      <el-date-picker
                        v-model="formData.xzssKz.zdRq"
                        type="date"
                        value-format="x"
                        placeholder="选择装订日期"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row>
                  <el-col :span="8">
                    <el-form-item label="是否移交" prop="xzssKz.yjQk">
                      <el-select
                        v-model="formData.xzssKz.yjQk"
                        placeholder="请选择"
                        style="width: 100%"
                      >
                        <el-option label="是" :value="1" />
                        <el-option label="否" :value="0" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="移交人" prop="xzssKz.yjr">
                      <el-input v-model="formData.xzssKz.yjr" placeholder="请输入移交人" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="移交日期" prop="xzssKz.yjRq">
                      <el-date-picker
                        v-model="formData.xzssKz.yjRq"
                        type="date"
                        value-format="x"
                        placeholder="选择移交日期"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-form-item label="备注" prop="xzssKz.bz">
                  <el-input v-model="formData.xzssKz.bz" type="textarea" placeholder="请输入备注" />
                </el-form-item>

                <h3 class="section-title">相关文书列表</h3>

                <div class="document-actions">
                  <el-button type="primary" plain size="small" @click="addDocRow">
                    <Icon icon="ep:plus" class="mr-5px" /> 添加行
                  </el-button>
                </div>

                <el-table :data="docList" border class="document-table">
                  <el-table-column label="序号" type="index" width="60" align="center" />
                  <el-table-column label="文书名称" align="center">
                    <template #default="{ row }">
                      <el-input v-model="row.docName" placeholder="请输入文书名称" />
                    </template>
                  </el-table-column>
                  <el-table-column label="收文日期" align="center">
                    <template #default="{ row }">
                      <el-date-picker
                        v-model="row.docDate"
                        type="date"
                        value-format="x"
                        placeholder="选择日期"
                        style="width: 100%"
                      />
                    </template>
                  </el-table-column>
                  <el-table-column label="主要内容" align="center">
                    <template #default="{ row }">
                      <el-input v-model="row.docContent" placeholder="请输入主要内容" />
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="80" align="center">
                    <template #default="{ $index }">
                      <el-button link type="danger" @click="deleteDocRow($index)">删除</el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-form>
          </el-tab-pane>

          <el-tab-pane label="办理单" name="oaForm">
            <div id="printDivTag" class="form-scroll-area">
              <div class="oa-container">
                <div class="doc-title">义乌市自然资源和规划局行政诉讼审批表</div>

                <div class="meta-info">
                  <div class="meta-left">
                    <span
                      >收文日期：<span class="meta-input">{{
                        formatDate(formData.swRq)
                      }}</span></span
                    >
                  </div>
                  <div class="meta-right">
                    <span
                      >来文号：<span class="meta-input">{{ formData.swWh }}</span></span
                    >
                  </div>
                </div>

                <table class="oa-table">
                  <colgroup>
                    <col style="width: 160px" />
                    <col style="width: auto" />
                    <col style="width: 160px" />
                    <col style="width: 150px" />
                  </colgroup>
                  <tbody>
                    <tr>
                      <td class="label-cell">监督监管</td>
                      <td class="data-text">
                        <div
                          class="check-item w-full h-full cursor-pointer select-none"
                          @click="formData.issupervise = formData.issupervise === 1 ? 0 : 1"
                        >
                          <span class="checkbox-mock">
                            <span v-if="formData.issupervise === 1">✔</span>
                          </span>
                          进行监督监管
                        </div>
                      </td>
                      <td class="label-cell" style="white-space: nowrap">科室办理办结日期</td>
                      <td class="data-text center-text" style="padding: 0">
                        <el-date-picker
                          v-model="formData.zhubandate"
                          type="date"
                          value-format="x"
                          placeholder="选择日期"
                          style="width: 100%; border: none"
                        />
                      </td>
                    </tr>

                    <tr>
                      <td class="label-cell" rowspan="2">拟办意见</td>
                      <td colspan="3" class="h-80 data-text text-left"> </td>
                    </tr>
                    <tr>
                      <td colspan="3" class="signature-row">
                        <div class="sig-container">
                          <span style="width: 40%">办理人：<span class="sign-input"></span></span>
                          <span style="width: 40%">日期：<span class="sign-input"></span></span>
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td class="label-cell" rowspan="2">局长意见</td>
                      <td colspan="3" class="h-80 data-text text-left"> </td>
                    </tr>
                    <tr>
                      <td colspan="3" class="signature-row">
                        <div class="sig-container">
                          <span style="width: 40%">办理人：<span class="sign-input"></span></span>
                          <span style="width: 40%">日期：<span class="sign-input"></span></span>
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td class="label-cell" rowspan="2">局领导<br />意见</td>
                      <td class="sub-header">办理意见</td>
                      <td class="sub-header">办理人员</td>
                      <td class="sub-header">办理日期</td>
                    </tr>
                    <tr>
                      <td class="h-60 data-text"></td>
                      <td class="h-60 data-text center-text"></td>
                      <td class="h-60 data-text center-text"></td>
                    </tr>

                    <tr>
                      <td class="label-cell" rowspan="2">科室单位<br />办理意见</td>
                      <td class="sub-header">办理意见</td>
                      <td class="sub-header">办理人员</td>
                      <td class="sub-header">办理日期</td>
                    </tr>
                    <tr>
                      <td class="h-60 data-text"></td>
                      <td class="h-60 data-text center-text"></td>
                      <td class="h-60 data-text center-text"></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
    </el-col>
  </el-row>

  <ProcessSendDialog
    :show-sms="true"
    ref="sendDialogRef"
    title="发送诉讼申请"
    :show-reason="false"
    :process-definition-id="processDefinitionId"
    activity-id="Activity_108der5"
    @submit="submitForm"
  />

  <el-dialog v-model="fySelectVisible" title="选择复议案件" width="70%" append-to-body>
    <el-form :inline="true" :model="queryParamsFy" class="-mb-15px">
      <el-form-item label="案号">
        <el-input
          v-model="queryParamsFy.swWh"
          placeholder="请输入案号模糊搜索"
          clearable
          @keyup.enter="getFyList"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="getFyList"><Icon icon="ep:search" class="mr-5px" />查询</el-button>
        <el-button @click="resetQueryFy"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
      </el-form-item>
    </el-form>
    <el-table v-loading="listLoading" :data="xzfyList" border style="margin-top: 15px">
      <el-table-column label="诉讼文号" prop="swWh" />
      <el-table-column label="来文机关" prop="swJg" />
      <el-table-column label="收文日期" align="center">
        <template #default="scope">
          {{ formatDate(scope.row.swRq) }}
        </template>
      </el-table-column>
      <el-table-column label="原告" prop="sqr" />
      <el-table-column label="操作" width="100" align="center">
        <template #default="scope">
          <el-button type="primary" link @click="selectFy(scope.row)">选择</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-wrapper">
      <Pagination
        :total="totalFy"
        v-model:page="queryParamsFy.pageNo"
        v-model:limit="queryParamsFy.pageSize"
        @pagination="getFyList"
      />
    </div>
  </el-dialog>

  <el-dialog v-model="ssSelectVisible" title="选择上一审案件" width="70%" append-to-body>
    <el-form :inline="true" :model="queryParamsSs" class="-mb-15px">
      <el-form-item label="案号">
        <el-input
          v-model="queryParamsSs.swWh"
          placeholder="请输入案号模糊搜索"
          clearable
          @keyup.enter="getSsList"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="getSsList"><Icon icon="ep:search" class="mr-5px" />查询</el-button>
        <el-button @click="resetQuerySs"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
      </el-form-item>
    </el-form>
    <el-table v-loading="listLoading" :data="historyXzssList" border style="margin-top: 15px">
      <el-table-column label="诉讼文号" prop="swWh" />
      <el-table-column label="来文机关" prop="swJg" />
      <el-table-column label="收文日期" align="center">
        <template #default="scope">
          {{ formatDate(scope.row.swRq) }}
        </template>
      </el-table-column>
      <el-table-column label="原告" prop="sqr" />
      <el-table-column label="操作" width="100" align="center">
        <template #default="scope">
          <el-button type="primary" link @click="selectSs(scope.row)">选择</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-wrapper">
      <Pagination
        :total="totalSs"
        v-model:page="queryParamsSs.pageNo"
        v-model:limit="queryParamsSs.pageSize"
        @pagination="getSsList"
      />
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import ProcessSendDialog from '@/components/ProcessSendDialog/index.vue'

import { useTagsViewStore } from '@/store/modules/tagsView'
import * as DefinitionApi from '@/api/bpm/definition'
import BpmOperationGuide from '@/components/BpmOperationGuide/index.vue'
import { XzssApi } from '@/api/bpm/xzss'
import { CommentAttachApi } from '@/api/bpm/commentattach'
import { DICT_TYPE, getDictOptions } from '@/utils/dict'
import { useRoute, useRouter } from 'vue-router'

import { XzfyApi } from '@/api/bpm/xzfy'
import { dateUtil } from '@/utils/dateUtil'
import { uploadReturnInfo } from '@/api/infra/file'

defineOptions({ name: 'OAxzssCreate' })

const props = defineProps({
  embedded: { type: Boolean, default: false },
  businessId: { type: [Number, String], default: undefined }
})

const message = useMessage()
const { delView } = useTagsViewStore()
const { push, currentRoute } = useRouter()
const route = useRoute()
const isEditMode = computed(() => Boolean(props.businessId || route.query.businessId))

const activeTab = ref('form')

const formatDate = (val: any) => {
  if (!val) return ''
  return dateUtil(val).format('YYYY-MM-DD HH:mm')
}

const handleTdZlChange = () => {
  formData.value.tdZl = (tdZlPart1.value || '') + (tdZlPart2.value || '')
  if (!tdZlPart1.value && !tdZlPart2.value) {
    formData.value.tdZl = undefined
  }
}

const formLoading = ref(false)
const formRef = ref()
const uploadFileRef = ref()
const attachLoaded = ref(!isEditMode.value)

const sendDialogRef = ref()

// === 复议案件选择逻辑 ===
const queryParamsFy = reactive({
  pageNo: 1,
  pageSize: 10,
  swWh: undefined // 对应案号模糊搜索
})
const totalFy = ref(0)

// === 上一审案件选择逻辑 ===
const queryParamsSs = reactive({
  pageNo: 1,
  pageSize: 10,
  swWh: undefined
})
const totalSs = ref(0)

// 流程相关
const processDefineKey = 'oa_lawsuit' // 流程 Key
const processDefinitionId = ref('')

const tdZlPart1 = ref('')
const tdZlPart2 = ref('')

// 表单数据
const formData = ref({
  id: undefined,
  // 主表字段
  sqr: undefined,
  bsqr: undefined,
  dsr: undefined,
  tdZl: undefined,
  swWh: undefined,
  swJg: '义乌市人民法院',
  swRq: undefined,
  zhubandate: undefined,
  ssLx: undefined, // 诉讼类型(其实是诉讼阶段)
  lb1: undefined,
  lb2: undefined,
  lb3: undefined,
  lb4: undefined,
  lb5: undefined,
  ssNr: undefined, // 复议请求
  ssnr: undefined, // 诉讼内容
  cbr: undefined,
  cbRq: undefined,
  sfyjgRq: undefined,
  ssr: undefined,
  bssr: undefined,
  zssqr: undefined,
  zsbsqr: undefined,
  fyAh: undefined,
  fyGuid: undefined, // 复议关联ID
  ssAh: undefined,
  ssGuid: undefined, // 上一审关联ID
  issupervise: 1, // 默认打勾监督监管
  mailTip: 0,

  // 子表字段
  xzssKz: {
    cdpjRq: undefined,
    jyhRq: undefined,
    jyhNr: undefined,
    zksRq: undefined,
    pjJg: undefined,
    cdJg: undefined,
    xzPc: undefined,
    zxQk: undefined,
    zdr: undefined,
    zdRq: undefined,
    zdQk: undefined,
    yjr: undefined,
    yjRq: undefined,
    yjQk: undefined,
    bz: undefined,
    ktRq: undefined
  },

  attachFilePath: '',
  fileList: []
})

const docList = ref([{ docName: '', docDate: '', docContent: '' }])

// 基础表单校验规则
const formRules = reactive({
  swWh: [{ required: true, message: '来文号不能为空', trigger: 'blur' }],
  swJg: [{ required: true, message: '来文机关不能为空', trigger: 'change' }],
  sqr: [{ required: true, message: '原告不能为空', trigger: 'blur' }],
  bsqr: [{ required: true, message: '被告不能为空', trigger: 'blur' }],
  swRq: [{ required: true, message: '收文日期不能为空', trigger: 'change' }],
  tdZl: [{ required: true, message: '土地坐落不能为空', trigger: 'blur' }],
  lb1: [{ required: true, message: '案件类别不能为空', trigger: 'change' }],
  lb2: [{ required: true, message: '案件分类不能为空', trigger: 'change' }],
  lb3: [{ required: true, message: '涉及事项不能为空', trigger: 'change' }],
  lb4: [{ required: true, message: '案件类型不能为空', trigger: 'change' }],
  lb5: [{ required: true, message: '诉讼类别不能为空', trigger: 'change' }]
})

// === 动态表格操作 ===
const addDocRow = () => {
  docList.value.push({ docName: '', docDate: '', docContent: '' })
}

const deleteDocRow = (index: number) => {
  docList.value.splice(index, 1)
}

// === 复议案号、上一审案号 选择逻辑 ===
const fySelectVisible = ref(false)
const ssSelectVisible = ref(false)
const xzfyList = ref<any[]>([])
const historyXzssList = ref<any[]>([])
const listLoading = ref(false)

const openFySelect = async () => {
  fySelectVisible.value = true
  // 重置页码
  queryParamsFy.pageNo = 1
  await getFyList()
}

const getFyList = async () => {
  listLoading.value = true
  try {
    const res = await XzfyApi.getXzfyPageUnlinked(queryParamsFy)
    if (res) {
      xzfyList.value = res.list
      totalFy.value = res.total
    }
  } catch (e) {
    console.error(e)
  } finally {
    listLoading.value = false
  }
}
const selectFy = (row: any) => {
  formData.value.fyAh = row.swWh
  formData.value.fyGuid = row.xmGuid
  fySelectVisible.value = false
}

const selectSs = (row: any) => {
  formData.value.ssAh = row.swWh
  formData.value.ssGuid = row.xmGuid
  ssSelectVisible.value = false
}

const hasUploadingFile = () => {
  const rawFileList = uploadFileRef.value?.fileList || []
  return rawFileList.some((file: any) => file.status === 'ready' || file.status === 'uploading')
}

// 顶部发送按钮点击处理
const handleSendClick = async () => {
  // 1. 校验文件上传状态
  if (hasUploadingFile()) {
    message.warning('还有文件正在上传中，请稍后提交')
    return
  }

  // 2. 校验主表单必填项
  if (!formRef.value) return
  const isValid = await formRef.value.validate().catch(() => false)
  if (!isValid) {
    message.warning('请检查并完善基础信息必填项')
    return
  }

  // 3. 校验通过，打开统一组件弹窗
  const variables = {}
  sendDialogRef.value.open(variables)
}

// 弹窗确认提交
const submitForm = async (submitData: { nextNodeAssignees: any; variables: any; sendSms: boolean }) => {
  formLoading.value = true
  try {
    const data = buildRequestData()
    data.nextNodeAssignees = submitData.nextNodeAssignees
    data.sendSms = submitData.sendSms
    data.processVariablesStr = JSON.stringify(submitData.variables || {})

    if (!data.id) {
      const result = await XzssApi.saveXzss(data)
      data.id = result.id
      data.processInstanceId = result.processInstanceId
      await XzssApi.createFlowXzss({ ...data, fileList: undefined })
    } else {
      await XzssApi.createFlowXzss(data)
    }
    message.success('行政诉讼申请发起成功')

    sendDialogRef.value.close()

    setTimeout(() => {
      delView(unref(currentRoute))
      push('/bpm/unified')
    }, 200)
  } catch (error) {
    sendDialogRef.value.submitLoading = false
  } finally {
    formLoading.value = false
  }
}

const buildRequestData = () => {
  const data = { ...formData.value } as any
  data.otherRelatedInfo = JSON.stringify(docList.value)
  if (isEditMode.value && !attachLoaded.value) {
    data.fileList = undefined
    return data
  }
  const rawFileList = uploadFileRef.value?.fileList || []
  data.fileList = rawFileList
    .filter((item: any) => item.status === 'success' || item.commentAttachId)
    .map((item: any) => {
      let fileName = item.name
      let fileUrl = item.url

      if (item.response?.data) {
        const fileResponse = item.response.data
        fileName =
          typeof fileResponse === 'object' && fileResponse !== null
            ? fileResponse.name || item.name
            : item.name
        fileUrl =
          typeof fileResponse === 'object' && fileResponse !== null
            ? fileResponse.url || fileResponse.filepath || fileResponse.path || item.url
            : item.url
      }

      let extension = ''
      if (fileName && fileName.lastIndexOf('.') > -1) {
        extension = fileName.substring(fileName.lastIndexOf('.') + 1)
      }

      return {
        id: item.commentAttachId ?? undefined,
        filename: fileName,
        filepath: fileUrl,
        fileextension: extension
      }
    })
    .filter((item: any) => item.filepath)
  return data
}

const handleSave = async () => {
  if (hasUploadingFile()) {
    message.warning('还有文件正在上传中，请稍后保存')
    return
  }
  if (!formRef.value || !(await formRef.value.validate().catch(() => false))) return
  formLoading.value = true
  try {
    if (formData.value.id) {
      await XzssApi.updateXzss(buildRequestData())
      message.success('登记信息修改成功')
      return
    }
    const result = await XzssApi.saveXzss(buildRequestData())
    formData.value.id = result.id as any
    message.success('保存成功，已生成法规科登记待办')
    if (result.processInstanceId) {
      setTimeout(() => {
        delView(unref(currentRoute))
        const query: Record<string, any> = { id: result.processInstanceId }
        if (result.taskId) query.taskId = result.taskId
        push({ name: 'BpmProcessInstanceDetail', query })
      }, 200)
    }
  } finally {
    formLoading.value = false
  }
}

const resetQueryFy = () => {
  queryParamsFy.pageNo = 1
  queryParamsFy.swWh = undefined
  getFyList()
}

const openSsSelect = () => {
  ssSelectVisible.value = true
  resetQuerySs()
}

const getSsList = async () => {
  listLoading.value = true
  try {
    const res = await XzssApi.getXzssPage(queryParamsSs)
    if (res) {
      historyXzssList.value = res.list
      totalSs.value = res.total
    }
  } catch (e) {
    console.error(e)
  } finally {
    listLoading.value = false
  }
}

const resetQuerySs = () => {
  queryParamsSs.pageNo = 1
  queryParamsSs.swWh = undefined
  getSsList()
}

onMounted(async () => {
  const processDefinitionDetail = await DefinitionApi.getProcessDefinition(
    undefined,
    processDefineKey
  )
  if (!processDefinitionDetail) {
    message.error('流程未配置，请检查 Key: ' + processDefineKey)
    return
  }
  processDefinitionId.value = processDefinitionDetail.id

  const businessId = Number(props.businessId || route.query.businessId)
  if (businessId) {
    attachLoaded.value = false
    formLoading.value = true
    try {
      const detail: any = await XzssApi.getXzss(businessId)
      formData.value = {
        ...formData.value,
        ...detail,
        xzssKz: detail.xzssKz || detail.xzsskz || formData.value.xzssKz
      }
      tdZlPart2.value = detail.tdZl || ''
      docList.value = Array.isArray(detail.otherRelatedInfo)
        ? detail.otherRelatedInfo
        : JSON.parse(detail.otherRelatedInfo || '[]')
      if (!docList.value.length) docList.value = [{ docName: '', docDate: '', docContent: '' }]

      if (detail?.xmGuid) {
        try {
          const allAttach = await CommentAttachApi.getAttachListByDoc({
            docId: String(detail.xmGuid),
            docType: 'XZSS'
          })
          const baseFiles = (allAttach || [])
            .filter((item: any) => !item.taskId && !item.task_id)
            .map((item: any) => ({
              name: item.filename || item.fileName || '附件',
              url: item.fileUrl || item.filepath || item.filePath || '',
              status: 'success',
              commentAttachId: item.id
            }))
          await nextTick()
          if (uploadFileRef.value) {
            uploadFileRef.value.fileList = baseFiles
          }
          attachLoaded.value = true
        } catch (err) {
          console.error('加载诉讼基础附件失败:', err)
          attachLoaded.value = false
        }
      } else {
        attachLoaded.value = true
      }
    } finally {
      formLoading.value = false
    }
  }
})

const getFormValues = async () => {
  if (!props.embedded) return {}
  if (hasUploadingFile()) {
    message.warning('还有文件正在上传中，请稍后提交')
    throw new Error('还有文件正在上传中')
  }
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) {
    message.warning('请检查并完善登记信息必填项')
    throw new Error('登记信息校验不通过')
  }
  await XzssApi.updateXzss(buildRequestData())
  return {}
}

defineExpose({ getFormValues })
</script>

<style scoped>
.section-title {
  padding-left: 10px;
  margin-bottom: 15px;
  font-size: 16px;
  font-weight: bold;
  border-left: 4px solid #409eff;
}

.form-section {
  padding: 18px 8px 4px;
  margin-bottom: 20px;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgb(0 0 0 / 4%);
  box-sizing: border-box;
}

.form-section :deep(.el-form-item__label) {
  padding-right: 6px;
  white-space: nowrap;
}

.document-actions,
.document-table {
  width: calc(100% - 60px);
  margin-left: 60px;
}

.document-actions {
  margin-bottom: 10px;
  text-align: right;
}

.document-table {
  margin-bottom: 18px;
}

.custom-tabs {
  margin-top: -10px;
}

.embedded-create :deep(.el-tabs__header),
.embedded-create :deep(.el-card__header) {
  display: none;
}

.embedded-create :deep(.el-card__body) {
  padding: 0;
}

.embedded-create :deep(.el-card) {
  border: 0;
  box-shadow: none;
}

.embedded-create {
  width: 100%;
  overflow-x: hidden;
}

#printDivTag {
  padding: 20px;
  font-family: SimSun, 'Songti SC', STSong, serif;
  background-color: #fff;
}

#printDivTag .oa-container {
  width: 1040px !important;
  max-width: 100% !important;
  min-height: 1123px !important;
  padding: 40px 45px !important;
  margin: 20px auto !important;
  background-color: #fff;
  box-shadow: 0 4px 16px rgb(0 0 0 / 15%) !important;
  box-sizing: border-box !important;
}

#printDivTag .doc-title {
  margin-bottom: 24px;
  font-size: 30px;
  font-weight: bold;
  letter-spacing: 2px;
  color: #d71920;
  text-align: center;
}

#printDivTag .meta-info {
  display: flex;
  padding: 0 5px;
  margin-bottom: 12px;
  font-size: 16px;
  color: #333;
}

#printDivTag .meta-left {
  width: 50%;
}

#printDivTag .meta-right {
  width: 50%;
  text-align: right;
}

#printDivTag .meta-input {
  display: inline-block;
  min-width: 120px;
  text-align: center;
}

#printDivTag .oa-table {
  width: 100%;
  font-size: 17px !important;
  border: 2px solid #d71920;
  border-collapse: collapse;
  table-layout: fixed;
}

#printDivTag .oa-table td {
  padding: 18px 14px !important;
  font-size: 17px !important;
  line-height: 1.6 !important;
  color: #000;
  word-wrap: break-word;
  vertical-align: middle;
  border: 1px solid #d71920;
}

#printDivTag .label-cell {
  width: 160px !important;
  font-size: 17px !important;
  font-weight: bold;
  color: #d71920;
  text-align: center;
  background-color: #fffbfc;
  padding: 16px 6px !important;
  box-sizing: border-box !important;
}

#printDivTag .data-text {
  font-size: 17px !important;
}

#printDivTag .h-80 {
  height: 120px;
  vertical-align: top;
}

#printDivTag .h-60 {
  height: 70px;
}

#printDivTag .h-35 {
  height: 36px;
}

#printDivTag .oa-table td.signature-row {
  height: 36px;
  padding: 6px 12px !important;
  font-size: 16px;
}

#printDivTag .sig-container {
  display: flex;
  align-items: center;
  justify-content: space-around;
  height: 100%;
  color: #444;
  font-size: 16px;
}

#printDivTag .sign-input {
  display: inline-block;
  min-width: 100px;
}

#printDivTag .oa-table td.sub-header {
  height: 36px;
  padding: 6px 12px !important;
  font-size: 16px;
  font-weight: normal;
  text-align: center;
}

#printDivTag .text-left {
  text-align: left !important;
}

#printDivTag .check-item {
  display: flex;
  align-items: center;
  white-space: nowrap;
}

#printDivTag .checkbox-mock {
  position: relative;
  display: inline-flex;
  width: 14px;
  height: 14px;
  margin-right: 4px;
  font-size: 12px;
  font-weight: bold;
  line-height: 1;
  vertical-align: middle;
  background-color: transparent !important;
  border: 1px solid #000;
  align-items: center;
  justify-content: center;
}

.pagination-wrapper {
  width: 100%;
  padding-top: 10px;
  overflow: hidden;
}

:deep(.el-textarea__inner) {
  font-family: SimSun, 'Songti SC', STSong, serif !important;
  font-size: 16px !important;
}

:deep(.el-input__inner) {
  font-family: SimSun, 'Songti SC', STSong, serif !important;
  font-size: 16px !important;
}
</style>
