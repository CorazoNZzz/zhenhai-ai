<template>
  <div>
    <div class="flex-between" style="margin-bottom: 8px">
      <h2 style="margin: 0">排污许可证 AI 审核助手</h2>
      <div class="toolbar">
        <el-button size="small" @click="go('/permit-audit/rules')">规则库</el-button>
        <el-button size="small" @click="go('/permit-audit/alerts')">实时预警</el-button>
      </div>
    </div>

    <div class="page-section">
      <div class="flex-between">
        <h3 style="margin: 0">许可证导入解析</h3>
        <el-button size="small" type="primary" @click="notify">上传文件</el-button>
      </div>
      <div class="toolbar" style="margin: 8px 0">
        <el-button
          v-for="tpl in templates"
          :key="tpl.id"
          size="small"
          @click="applyTemplate(tpl)"
        >
          示例模板：{{ tpl.name }}
        </el-button>
      </div>
      <el-progress :percentage="progress" :status="progress < 100 ? 'active' : 'success'" />
      <el-descriptions :column="2" border style="margin-top: 8px">
        <el-descriptions-item label="企业名称">{{ current.company }}</el-descriptions-item>
        <el-descriptions-item label="统一社会信用代码">{{ current.code }}</el-descriptions-item>
        <el-descriptions-item label="排口数量">{{ current.outlets }}</el-descriptions-item>
        <el-descriptions-item label="重点因子">{{ current.factors.join(', ') }}</el-descriptions-item>
      </el-descriptions>
    </div>

    <div class="page-section">
      <div class="flex-between">
        <h3 style="margin: 0">关键信息提取与风险</h3>
        <el-button size="small" @click="notify">结构化处理</el-button>
      </div>
      <el-table :data="factorRows" border size="small" style="margin-top: 6px">
        <el-table-column prop="outlet" label="排口" />
        <el-table-column prop="factor" label="因子" />
        <el-table-column prop="limit" label="许可限值" />
        <el-table-column prop="status" label="状态" />
      </el-table>
      <div class="toolbar" style="margin-top: 8px">
        <el-tag type="danger">高风险：VOCs 限值缺字段</el-tag>
        <el-button size="small" type="primary" @click="openRectify">生成整改清单</el-button>
        <el-button size="small" @click="notify">导出报告</el-button>
      </div>
    </div>

    <div class="page-section">
      <h3 style="margin: 0">审核报告输出</h3>
      <el-card>
        <p>报告预览占位：包含风险标签、规则命中、整改建议。</p>
        <el-button size="small" @click="notify">导出报告</el-button>
      </el-card>
    </div>

    <el-dialog v-model="rectifyVisible" title="整改清单" width="520px">
      <el-table :data="rectifyItems" border size="small">
        <el-table-column prop="item" label="问题" />
        <el-table-column prop="action" label="整改措施" />
        <el-table-column width="120">
          <template #default="{ row }">
            <el-button size="small" @click="notify">标记已处理</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { permitTemplates } from '@/api/mockData';
import { fakeRequest } from '@/api/fakeRequest';

const router = useRouter();
const templates = permitTemplates;
const current = reactive({ ...templates[0] });
const progress = ref(50);
const factorRows = reactive([
  { outlet: '1# 排口', factor: 'SO2', limit: '50mg/m³', status: '达标' },
  { outlet: '2# 排口', factor: 'VOCs', limit: '20mg/m³', status: '缺字段' },
  { outlet: '雨水口', factor: 'COD', limit: '60mg/L', status: '监测中' }
]);
const rectifyVisible = ref(false);
const rectifyItems = reactive([
  { item: 'VOCs 限值缺失', action: '补充许可表字段' },
  { item: '雨水口因子未匹配', action: '添加 COD、氨氮因子' }
]);

const go = (path: string) => router.push(path);
const notify = () => ElMessage.info('原型占位，可按镇海模板适配/可接入真实接口替换');

const applyTemplate = async (tpl: (typeof templates)[number]) => {
  progress.value = 10;
  await fakeRequest(true, 400);
  Object.assign(current, tpl);
  progress.value = 100;
  ElMessage.success(`已切换到 ${tpl.name}`);
};

const openRectify = () => {
  rectifyVisible.value = true;
};
</script>
