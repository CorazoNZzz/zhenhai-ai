<template>
  <div>
    <div class="page-section">
      <div class="flex-between" style="margin-bottom: 8px">
        <div>
          <h2 style="margin: 0">镇海区生态环境智能监管 AI 辅助平台（原型）</h2>
          <p class="subtle">包含 AI 问答、智能分析、知识库、案卷评查、许可审核五大模块</p>
        </div>
        <el-button type="primary" @click="notify">获取演示指引</el-button>
      </div>
      <el-steps :active="2" finish-status="success" simple>
        <el-step title="1. 选择模块" description="左侧菜单直达" />
        <el-step title="2. 浏览示例" description="点击任意按钮均有反馈" />
        <el-step title="3. 需求确认" description="可替换为真实接口" />
      </el-steps>
    </div>

    <div class="page-section">
      <h3>模块入口</h3>
      <div class="card-grid">
        <el-card v-for="card in cards" :key="card.path" shadow="hover">
          <div class="flex-between">
            <div>
              <strong>{{ card.title }}</strong>
              <p class="subtle">{{ card.desc }}</p>
            </div>
            <el-tag type="success">{{ card.tag }}</el-tag>
          </div>
          <div class="toolbar" style="margin-top: 12px">
            <el-button size="small" type="primary" @click="go(card.path)">
              进入
            </el-button>
            <el-button size="small" @click="notify">占位操作</el-button>
          </div>
        </el-card>
      </div>
    </div>

    <div class="page-section">
      <h3>演示路径提示</h3>
      <el-timeline>
        <el-timeline-item v-for="item in tips" :key="item.title" :timestamp="item.step" type="primary">
          <div class="flex-between">
            <div>
              <strong>{{ item.title }}</strong>
              <p class="subtle">{{ item.desc }}</p>
            </div>
            <el-button size="small" @click="go(item.link)">马上体验</el-button>
          </div>
        </el-timeline-item>
      </el-timeline>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';

const router = useRouter();

const cards = [
  { title: 'AI 知识问答', desc: 'DeepSeek 风格三栏工作台', tag: '聊天', path: '/chat' },
  { title: '智能分析系统', desc: '问数、数据注释、专项场景', tag: '分析', path: '/analysis' },
  { title: '知识库管理', desc: '分类导航/检索/个人库/问答', tag: '知识库', path: '/kb' },
  { title: '案卷评查助手', desc: '评查闭环/归档管理/质量评估', tag: '执法', path: '/case-review' },
  { title: '排污许可证审核', desc: '解析闭环/规则库/预警', tag: '许可', path: '/permit-audit' }
];

const tips = [
  { title: '体验 AI 对话与收藏', desc: '复制/收藏/再生成/导出', step: 'Step 1', link: '/chat' },
  { title: 'AI 问数拆解', desc: '自然语言→指标/时间/对象', step: 'Step 2', link: '/analysis/ask' },
  { title: '知识库文档预览问答', desc: '预览抽屉/问答弹窗', step: 'Step 3', link: '/kb' },
  { title: '案卷规则命中详情', desc: '展开规则命中与整改指引', step: 'Step 4', link: '/case-review' },
  { title: '许可预警演示', desc: '示例模板切换+实时预警', step: 'Step 5', link: '/permit-audit/alerts' }
];

const go = (path: string) => router.push(path);
const notify = () => ElMessage.info('原型占位，可按镇海模板适配/可接入真实接口替换');
</script>
