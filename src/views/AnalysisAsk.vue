<template>
  <div class="page-section">
    <div class="flex-between">
      <h3 style="margin: 0">AI 问数主页</h3>
      <el-button @click="notify" type="primary">导出结果</el-button>
    </div>
    <el-input
      v-model="question"
      placeholder="例如：近三个月镇海石化园区 VOCs 排放与气象的相关性"
      size="large"
      @keyup.enter="ask"
      style="margin: 12px 0"
    />
    <div class="toolbar">
      <el-button v-for="q in examples" :key="q" size="small" @click="useExample(q)">{{ q }}</el-button>
      <el-button type="primary" :loading="loading" @click="ask">提交</el-button>
    </div>

    <el-divider />
    <div class="card-grid">
      <el-card>
        <h4>AI 理解拆解</h4>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="指标">{{ parsed.indicator }}</el-descriptions-item>
          <el-descriptions-item label="时间范围">{{ parsed.time }}</el-descriptions-item>
          <el-descriptions-item label="对象">{{ parsed.target }}</el-descriptions-item>
        </el-descriptions>
      </el-card>
      <el-card>
        <h4>查询结果</h4>
        <el-radio-group v-model="viewType" size="small">
          <el-radio-button label="表格" />
          <el-radio-button label="图表" />
        </el-radio-group>
        <div v-if="viewType === '表格'" style="margin-top: 8px">
          <el-table :data="tableData" border size="small">
            <el-table-column prop="date" label="日期" />
            <el-table-column prop="value" label="指标值" />
            <el-table-column prop="note" label="备注" />
          </el-table>
        </div>
        <div v-else class="chart-placeholder">
          <p>图表占位（折线/柱状均可扩展）</p>
          <el-button size="small" @click="notify">切换图形</el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { fakeRequest } from '@/api/fakeRequest';

const question = ref('');
const examples = [
  '本月危废联单缺失的企业有哪些？',
  '镇海港区雨水口 COD 超标趋势',
  '近7日 VOCs 预警次数与风向关系'
];
const loading = ref(false);
const viewType = ref<'表格' | '图表'>('表格');
const parsed = reactive({ indicator: '指标未解析', time: '时间未解析', target: '对象未解析' });
const tableData = reactive<{ date: string; value: number; note: string }[]>([]);

const ask = async () => {
  if (!question.value) return;
  loading.value = true;
  const res = await fakeRequest({
    indicator: 'VOCs/氨氮/危废异常',
    time: '近30天',
    target: '镇海区重点监管企业'
  });
  parsed.indicator = res.indicator;
  parsed.time = res.time;
  parsed.target = res.target;
  tableData.splice(
    0,
    tableData.length,
    { date: '本周', value: 12, note: '触发预警3次' },
    { date: '上周', value: 9, note: '达标率 92%' },
    { date: '上上周', value: 7, note: '新增整改 2 起' }
  );
  loading.value = false;
  ElMessage.success('查询完成（mock）');
};

const useExample = (q: string) => {
  question.value = q;
  ask();
};

const notify = () => ElMessage.info('原型占位，可按镇海模板适配/可接入真实接口替换');
</script>

<style scoped>
.chart-placeholder {
  background: #f1f5f9;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
}
</style>
