<template>
  <div class="page-section">
    <div class="flex-between">
      <h3 style="margin: 0">智能归档管理</h3>
      <el-button size="small" type="primary" @click="notify">批量上传扫描件</el-button>
    </div>
    <el-progress :percentage="batchProgress" :status="batchProgress < 100 ? 'active' : 'success'" />
    <div class="card-grid" style="margin-top: 8px">
      <el-card>
        <strong>OCR 批处理</strong>
        <p class="subtle">识别完成 {{ batchProgress }}%</p>
        <el-button size="small" @click="runBatch">开始批处理</el-button>
      </el-card>
      <el-card>
        <strong>归档目录</strong>
        <el-tree :data="folders" default-expand-all style="margin-top: 6px" @node-click="selectFolder" />
      </el-card>
      <el-card>
        <strong>案卷列表</strong>
        <el-table :data="cases" size="small" border style="margin-top: 6px">
          <el-table-column prop="name" label="案卷" />
          <el-table-column prop="status" label="状态" width="100" />
          <el-table-column width="140">
            <template #default="{ row }">
              <el-button size="small" @click="openArchive(row)">归档到...</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <div class="page-section">
      <h3 style="margin: 0">案卷质量智能评估</h3>
      <el-card>
        <div class="flex-between">
          <el-statistic title="综合评分" :value="87" />
          <el-button size="small" @click="notify">导出</el-button>
        </div>
        <el-table :data="dimensions" size="small" border style="margin-top: 8px">
          <el-table-column prop="name" label="维度" />
          <el-table-column prop="score" label="得分" />
          <el-table-column prop="advice" label="改进建议" />
        </el-table>
      </el-card>
    </div>

    <el-dialog v-model="archiveDialog" title="归档到..." width="420px">
      <el-select v-model="targetFolder" placeholder="选择目录" style="width: 100%">
        <el-option v-for="f in folderOptions" :key="f" :label="f" :value="f" />
      </el-select>
      <template #footer>
        <el-button @click="archiveDialog = false">取消</el-button>
        <el-button type="primary" @click="notify">占位保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { fakeRequest } from '@/api/fakeRequest';

const batchProgress = ref(30);
const folders = reactive([
  { label: '2024 年', children: [{ label: '12 月' }, { label: '11 月' }] },
  { label: '2023 年', children: [{ label: '12 月' }] }
]);
const folderOptions = ['2024/12', '2024/11', '2023/12'];
const cases = reactive([
  { name: '涉气排放超标处罚案卷', status: '待归档' },
  { name: '危废转移备案案卷', status: '待归档' }
]);
const dimensions = reactive([
  { name: '材料完整性', score: 90, advice: '补充送达回证' },
  { name: '规则符合度', score: 85, advice: '补齐法律条款引用' },
  { name: '流程规范', score: 84, advice: '完善笔录签名' }
]);
const archiveDialog = ref(false);
const targetFolder = ref('');

const notify = () => ElMessage.info('原型占位，可按镇海模板适配/可接入真实接口替换');

const runBatch = async () => {
  batchProgress.value = 10;
  const timer = setInterval(() => {
    batchProgress.value += 10;
    if (batchProgress.value >= 100) {
      clearInterval(timer);
    }
  }, 200);
  await fakeRequest(true, 600);
};

const selectFolder = () => {
  notify();
};

const openArchive = (row: (typeof cases)[number]) => {
  targetFolder.value = folderOptions[0];
  archiveDialog.value = true;
};
</script>
