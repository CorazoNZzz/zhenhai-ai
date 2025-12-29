<template>
  <div class="page-section">
    <div class="flex-between">
      <h3 style="margin: 0">实时监控与预警</h3>
      <el-button size="small" @click="openThreshold">阈值设置</el-button>
    </div>
    <el-radio-group v-model="filter" size="small" style="margin: 8px 0">
      <el-radio-button label="全部" />
      <el-radio-button label="高" />
      <el-radio-button label="中" />
    </el-radio-group>
    <el-table :data="filteredAlerts" border size="small">
      <el-table-column prop="id" label="ID" width="100" />
      <el-table-column prop="name" label="预警" />
      <el-table-column prop="level" label="级别" width="80" />
      <el-table-column prop="source" label="来源" />
      <el-table-column prop="status" label="状态" width="100" />
      <el-table-column prop="time" label="时间" width="100" />
      <el-table-column width="160">
        <template #default="{ row }">
          <el-button size="small" @click="markHandled(row)">标记已处理</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="thresholdDialog" title="阈值设置" width="420px">
      <el-form label-width="120px">
        <el-form-item label="VOCs 阈值">
          <el-input v-model="form.vocs" />
        </el-form-item>
        <el-form-item label="COD 阈值">
          <el-input v-model="form.cod" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="thresholdDialog = false">取消</el-button>
        <el-button type="primary" @click="notify">占位保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { alerts } from '@/api/mockData';

const filter = ref<'全部' | '高' | '中'>('全部');
const rows = reactive(alerts.map((a) => ({ ...a })));
const thresholdDialog = ref(false);
const form = reactive({ vocs: '80%', cod: '60mg/L' });

const filteredAlerts = computed(() =>
  filter.value === '全部' ? rows : rows.filter((r) => r.level === filter.value)
);

const markHandled = (row: (typeof rows)[number]) => {
  row.status = '已处理';
  ElMessage.success('已标记');
};

const openThreshold = () => {
  thresholdDialog.value = true;
};

const notify = () => ElMessage.info('原型占位，可按镇海模板适配/可接入真实接口替换');
</script>
