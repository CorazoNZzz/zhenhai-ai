<template>
  <div>
    <div class="flex-between" style="margin-bottom: 8px">
      <h2 style="margin: 0">行政执法案卷 AI 评查助手</h2>
      <div class="toolbar">
        <el-button size="small" @click="go('/case-review/archive')">归档管理</el-button>
        <el-button size="small" @click="go('/case-review/quality')">质量评估</el-button>
        <el-button size="small" @click="go('/case-review/rules')">规则库</el-button>
      </div>
    </div>

    <div class="page-section">
      <div class="flex-between">
        <h3 style="margin: 0">文书上传与识别</h3>
        <el-button size="small" @click="notify">上传占位</el-button>
      </div>
      <el-progress :percentage="80" :status="ocrProcessing ? 'active' : 'success'" style="margin-top: 6px" />
      <div class="card-grid" style="margin-top: 8px">
        <el-card>
          <strong>OCR 智能识别</strong>
          <p class="subtle">进度 {{ ocrProcessing ? '识别中' : '已完成' }}</p>
          <el-button size="small" @click="toggleOcr">重新识别</el-button>
        </el-card>
        <el-card>
          <strong>关键要素提取</strong>
          <el-table :data="elements" size="small" border style="margin-top: 6px">
            <el-table-column prop="field" label="要素" />
            <el-table-column prop="value" label="内容" />
          </el-table>
        </el-card>
      </div>
    </div>

    <div class="page-section">
      <div class="flex-between">
        <h3 style="margin: 0">规则命中详情</h3>
        <el-button size="small" type="primary" @click="notify">重新校验</el-button>
      </div>
      <el-table :data="caseData" border size="small" style="margin-top: 6px">
        <el-table-column prop="id" label="案卷" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="status" label="状态" />
        <el-table-column prop="score" label="评分" />
        <el-table-column width="200">
          <template #default="{ row }">
            <el-button size="small" @click="openRules(row)">命中详情</el-button>
            <el-button size="small" @click="openRectify(row)">整改指引</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="page-section">
      <h3 style="margin: 0">评查报告</h3>
      <el-button size="small" @click="openReport = true">报告预览</el-button>
      <el-button size="small" @click="notify">导出</el-button>
    </div>

    <el-dialog v-model="ruleDialog" title="规则命中详情" width="560px">
      <el-table :data="currentRuleHits" border size="small">
        <el-table-column prop="id" label="规则ID" width="120" />
        <el-table-column prop="desc" label="说明" />
        <el-table-column prop="threshold" label="阈值" width="100" />
        <el-table-column prop="reason" label="命中原因" />
      </el-table>
    </el-dialog>

    <el-dialog v-model="rectifyDialog" title="整改指引" width="520px">
      <el-skeleton :rows="3" animated v-if="rectifyLoading" />
      <el-card v-else>
        <p>{{ rectifyContent }}</p>
        <el-button type="primary" @click="notify">导出整改清单</el-button>
      </el-card>
    </el-dialog>

    <el-dialog v-model="openReport" title="评查报告预览" width="620px">
      <p>案卷评分、命中规则、整改建议等内容占位。</p>
      <el-button type="primary" @click="notify">导出报告</el-button>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { caseFiles } from '@/api/mockData';
import { fakeRequest, placeHolderMessage } from '@/api/fakeRequest';

const router = useRouter();
const caseData = caseFiles;
const elements = [
  { field: '案件名称', value: '涉气排放超标处罚' },
  { field: '检查时间', value: '2024-12-12 10:20' },
  { field: '执法人员', value: '镇海大队' },
  { field: '关联排口', value: '2# 烟囱' }
];
const ocrProcessing = ref(true);
const ruleDialog = ref(false);
const rectifyDialog = ref(false);
const rectifyLoading = ref(false);
const rectifyContent = ref('');
const currentRuleHits = ref(caseData[0].ruleHits);
const openReport = ref(false);

const go = (path: string) => router.push(path);
const notify = () => ElMessage.info(placeHolderMessage);

const toggleOcr = () => {
  ocrProcessing.value = !ocrProcessing.value;
};

const openRules = (row: (typeof caseData)[number]) => {
  currentRuleHits.value = row.ruleHits;
  ruleDialog.value = true;
};

const openRectify = async (row: (typeof caseData)[number]) => {
  rectifyDialog.value = true;
  rectifyLoading.value = true;
  const res = await fakeRequest(
    `针对 ${row.name} 的整改指引：补充告知书送达回证、补齐危废联单签章、更新规则引用。`,
    700
  );
  rectifyContent.value = res;
  rectifyLoading.value = false;
};
</script>
