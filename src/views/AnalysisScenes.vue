<template>
  <div class="page-section">
    <div class="flex-between">
      <h3 style="margin: 0">镇海专项 AI 数据分析场景</h3>
      <el-tag type="success">地图/轨迹/趋势占位</el-tag>
    </div>

    <el-tabs v-model="tab">
      <el-tab-pane label="特勤二站智能监控" name="special">
        <div class="toolbar" style="margin-bottom: 8px">
          <el-button size="small" @click="notify">地图占位</el-button>
          <el-button size="small" @click="notify">轨迹回放</el-button>
        </div>
        <el-table :data="events" size="small" border>
          <el-table-column prop="time" label="时间" width="120" />
          <el-table-column prop="location" label="位置" />
          <el-table-column prop="issue" label="异常" />
          <el-table-column width="120">
            <template #default="{ row }">
              <el-button size="small" @click="openTrace(row)">溯源分析</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="企业精准监管" name="company">
        <div class="toolbar" style="margin-bottom: 8px">
          <el-select v-model="riskFilter" size="small" placeholder="按风险筛选" style="width: 160px">
            <el-option label="全部" value="全部" />
            <el-option label="高风险" value="高" />
            <el-option label="中风险" value="中" />
          </el-select>
          <el-button size="small" @click="notify">刷新</el-button>
        </div>
        <el-table :data="filteredCompanies" size="small" border>
          <el-table-column prop="name" label="企业" />
          <el-table-column prop="code" label="统一社会信用代码" />
          <el-table-column prop="risk" label="风险等级" />
          <el-table-column width="140">
            <template #default="{ row }">
              <el-button size="small" @click="viewCompany(row)">查看详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="区域环境质量分析" name="region">
        <div class="toolbar" style="margin-bottom: 8px">
          <el-button size="small" @click="notify">区域指标总览</el-button>
          <el-button size="small" type="primary" @click="notify">导出</el-button>
        </div>
        <el-card shadow="never">
          <div class="card-grid">
            <el-statistic title="AQI 均值" :value="72" />
            <el-statistic title="PM2.5 均值" :value="28" />
            <el-statistic title="氮氧化物均值" :value="32" />
          </div>
          <el-button style="margin-top: 10px" @click="openRegion = true">查看区域详情</el-button>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-drawer v-model="traceDrawer" title="溯源分析卡片" size="30%">
      <p><strong>{{ currentEvent?.issue }}</strong></p>
      <p class="subtle">{{ currentEvent?.location }} · {{ currentEvent?.time }}</p>
      <el-alert title="疑似来源：上游风向指向石化园区南部排口" type="warning" show-icon />
      <el-button type="primary" style="margin-top: 10px" @click="notify">生成核查清单</el-button>
    </el-drawer>

    <el-drawer v-model="companyDrawer" title="企业详情" size="32%">
      <p><strong>{{ currentCompany?.name }}</strong></p>
      <p class="subtle">{{ currentCompany?.code }}</p>
      <el-tag type="danger">{{ currentCompany?.risk }}</el-tag>
      <el-divider />
      <el-alert title="风险卡片" type="error" show-icon />
      <el-button style="margin-top: 8px" @click="notify">抽屉占位</el-button>
    </el-drawer>

    <el-dialog v-model="openRegion" title="区域详情" width="520px">
      <el-table :data="regionRows" size="small" border>
        <el-table-column prop="area" label="区域" />
        <el-table-column prop="aqi" label="AQI" />
        <el-table-column prop="trend" label="趋势" />
        <el-table-column width="120">
          <template #default="{ row }">
            <el-button size="small" @click="notify">趋势占位</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';

const tab = ref('special');
const events = reactive([
  { time: '10:30', location: '特勤二站北门', issue: '颗粒物突增' },
  { time: '09:50', location: '镇海大道', issue: 'VOCs 瞬时升高' },
  { time: '08:10', location: '石化园区西侧', issue: '异味投诉' }
]);
const companies = reactive([
  { name: '镇海石化有限公司', code: '91330211MA1234567X', risk: '高' },
  { name: '镇海绿色环保科技有限公司', code: '91330211MA9876543Z', risk: '中' },
  { name: '镇海港务集团', code: '91330211MA1928374K', risk: '高' }
]);
const riskFilter = ref<'全部' | '高' | '中'>('全部');
const traceDrawer = ref(false);
const currentEvent = ref<(typeof events)[number]>();
const companyDrawer = ref(false);
const currentCompany = ref<(typeof companies)[number]>();
const openRegion = ref(false);
const regionRows = reactive([
  { area: '镇海石化园区', aqi: 75, trend: '平稳' },
  { area: '澥浦镇', aqi: 68, trend: '下降' },
  { area: '九龙湖', aqi: 55, trend: '优' }
]);

const filteredCompanies = computed(() =>
  riskFilter.value === '全部'
    ? companies
    : companies.filter((c) => c.risk === riskFilter.value)
);

const notify = () => ElMessage.info('原型占位，可按镇海模板适配/可接入真实接口替换');

const openTrace = (row: (typeof events)[number]) => {
  currentEvent.value = row;
  traceDrawer.value = true;
};

const viewCompany = (row: (typeof companies)[number]) => {
  currentCompany.value = row;
  companyDrawer.value = true;
};
</script>
