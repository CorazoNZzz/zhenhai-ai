<template>
  <div class="page-section">
    <div class="flex-between">
      <h3 style="margin: 0">案卷质量评估</h3>
      <el-button size="small" @click="notify">导出报告</el-button>
    </div>
    <el-card>
      <div class="card-grid">
        <el-statistic title="综合得分" :value="92" />
        <el-statistic title="程序合规" :value="90" />
        <el-statistic title="证据充分" :value="88" />
        <el-statistic title="文书完整" :value="94" />
      </div>
      <el-table :data="advices" size="small" border style="margin-top: 10px">
        <el-table-column prop="dimension" label="维度" />
        <el-table-column prop="advice" label="改进建议" />
        <el-table-column width="120">
          <template #default="{ row }">
            <el-button size="small" @click="notify">标记已整改</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { ElMessage } from 'element-plus';

const advices = reactive([
  { dimension: '送达程序', advice: '补充送达回证扫描件' },
  { dimension: '处罚裁量', advice: '引用镇海裁量基准第 4 条' },
  { dimension: '证据链', advice: '补充现场照片和监测报告质控记录' }
]);

const notify = () => ElMessage.info('原型占位，可按镇海模板适配/可接入真实接口替换');
</script>
