<template>
  <el-container class="layout">
    <el-header height="64px" class="top-bar">
      <div class="flex-between">
        <div class="brand">
          <span class="brand-mark">镇海生态环境 · AI辅助平台（原型）</span>
          <el-tag type="success" effect="plain">zh-ai-prototype</el-tag>
        </div>
        <div class="toolbar">
          <el-input
            v-model="globalSearch"
            placeholder="全局搜索入口 / 场景直达"
            clearable
            style="width: 220px"
            size="small"
            @keyup.enter="notify('原型占位，可按镇海模板适配/可接入真实接口替换')"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button size="small" @click="notify('原型占位，可按镇海模板适配/可接入真实接口替换')">
            需求登记
          </el-button>
          <el-button size="small" type="primary" @click="clearLocal">
            清空本地记录
          </el-button>
          <el-button size="small" text @click="toggleCollapse">
            <el-icon><Fold v-if="!collapsed" /><Expand v-else /></el-icon>
          </el-button>
        </div>
      </div>
    </el-header>
    <el-container>
      <el-aside :width="collapsed ? '68px' : '240px'" class="sidebar">
        <el-menu
          :default-active="activePath"
          router
          class="el-menu-vertical-demo"
          :collapse="collapsed"
          background-color="#0f172a"
          text-color="#e5e7eb"
          active-text-color="#ffd04b"
        >
          <template v-for="item in menus" :key="item.path">
            <el-sub-menu v-if="item.children" :index="item.path">
              <template #title>
                <el-icon><Menu /></el-icon>
                <span>{{ item.label }}</span>
              </template>
              <el-menu-item v-for="child in item.children" :index="child.path" :key="child.path">
                {{ child.label }}
              </el-menu-item>
            </el-sub-menu>
            <el-menu-item v-else :index="item.path">
              <el-icon><House /></el-icon>
              <span>{{ item.label }}</span>
            </el-menu-item>
          </template>
        </el-menu>
      </el-aside>
      <el-main class="main-area">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessageBox, ElMessage } from 'element-plus';
import { Expand, Fold, House, Menu, Search } from '@element-plus/icons-vue';

const route = useRoute();
const router = useRouter();
const collapsed = ref(false);
const globalSearch = ref('');

const menus = reactive([
  { path: '/', label: '首页' },
  {
    path: '/chat',
    label: 'AI知识问答系统'
  },
  {
    path: '/analysis',
    label: '智能分析系统',
    children: [
      { path: '/analysis/ask', label: '问数主页' },
      { path: '/analysis/metadata', label: '数据注释体系' },
      { path: '/analysis/scenes', label: '专项场景' }
    ]
  },
  {
    path: '/kb',
    label: '知识库管理',
    children: [
      { path: '/kb/bookmarks', label: '书签导航' },
      { path: '/kb/personal', label: '个人知识库' }
    ]
  },
  {
    path: '/case-review',
    label: '行政执法案卷评查',
    children: [
      { path: '/case-review/archive', label: '归档管理' },
      { path: '/case-review/quality', label: '质量评估' },
      { path: '/case-review/rules', label: '规则库' }
    ]
  },
  {
    path: '/permit-audit',
    label: '排污许可证审核',
    children: [
      { path: '/permit-audit/rules', label: '规则库' },
      { path: '/permit-audit/alerts', label: '实时预警' }
    ]
  }
]);

const activePath = computed(() => route.path);

const notify = (msg: string) => {
  ElMessage.info(msg);
};

const toggleCollapse = () => {
  collapsed.value = !collapsed.value;
};

const clearLocal = () => {
  ElMessageBox.confirm('确认清空 zh_ai_proto_ 前缀的所有本地存储？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  }).then(() => {
    const toRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith('zh_ai_proto_')) {
        toRemove.push(key);
      }
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
    router.replace('/');
    ElMessage.success('已清空本地记录（占位）');
  });
};
</script>

<style scoped>
.layout {
  min-height: 100vh;
}

.top-bar {
  background: #0b172f;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.sidebar {
  background: #0f172a;
  color: #e5e7eb;
  border-right: 1px solid rgba(255, 255, 255, 0.04);
}

.main-area {
  height: calc(100vh - 64px);
  overflow-y: auto;
}
</style>
