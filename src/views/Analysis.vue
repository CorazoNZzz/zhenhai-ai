<template>
  <div>
    <div class="flex-between" style="margin-bottom: 10px">
      <h2 style="margin: 0">智能分析系统</h2>
      <div class="toolbar">
        <el-button size="small" @click="go('/analysis/ask')">问数主页</el-button>
        <el-button size="small" @click="go('/analysis/metadata')">数据注释体系</el-button>
        <el-button size="small" @click="go('/analysis/scenes')">专项场景</el-button>
      </div>
    </div>

    <div class="page-section">
      <div class="flex-between">
        <h3 style="margin: 0">数据库结构深度解析</h3>
        <el-select v-model="selectedTable" placeholder="选择数据表" size="small" style="width: 220px">
          <el-option v-for="t in tables" :key="t.name" :label="t.name" :value="t.name" />
        </el-select>
      </div>
      <el-table :data="fieldRows" style="margin-top: 10px" border size="small">
        <el-table-column prop="field" label="字段" />
        <el-table-column prop="desc" label="说明" />
        <el-table-column label="注释">
          <template #default="{ row }">
            <el-tag type="info">{{ row.annotation || '待补充' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column width="160">
          <template #default="{ row }">
            <el-button size="small" @click="editField(row)">注释编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="page-section">
      <div class="flex-between">
        <h3 style="margin: 0">业务逻辑关系梳理</h3>
        <el-button size="small" @click="notify">节点视图占位</el-button>
      </div>
      <div class="card-grid">
        <el-card v-for="node in relations" :key="node.id" shadow="hover">
          <div class="flex-between">
            <div>
              <strong>{{ node.name }}</strong>
              <p class="subtle">{{ node.type }}</p>
            </div>
            <el-tag>{{ node.relations.length }} 关联</el-tag>
          </div>
          <el-button size="small" style="margin-top: 6px" @click="viewNode(node)">查看详情</el-button>
        </el-card>
      </div>
    </div>

    <div class="page-section">
      <div class="flex-between">
        <h3 style="margin: 0">查询规则库构建</h3>
        <el-button size="small" type="primary" @click="openRuleEditor()">新增规则</el-button>
      </div>
      <el-table :data="rules" border size="small" style="margin-top: 8px">
        <el-table-column prop="id" label="ID" width="100" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="scope" label="适用范围" />
        <el-table-column prop="desc" label="逻辑描述" />
        <el-table-column label="启用" width="100">
          <template #default="{ row }">
            <el-switch v-model="row.enabled" @change="notify" />
          </template>
        </el-table-column>
        <el-table-column width="140">
          <template #default="{ row }">
            <el-button size="small" @click="openRuleEditor(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="fieldDialogVisible" title="注释编辑" width="420px">
      <el-form label-width="90px">
        <el-form-item label="字段">{{ editingField?.field }}</el-form-item>
        <el-form-item label="注释">
          <el-input v-model="editingField.annotation" placeholder="输入注释（占位）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="fieldDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveField">占位保存</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="nodeDrawer" title="关系详情" size="30%">
      <p><strong>{{ currentNode?.name }}</strong></p>
      <el-tag type="info">{{ currentNode?.type }}</el-tag>
      <p style="margin-top: 8px">关联节点：</p>
      <el-timeline>
        <el-timeline-item v-for="r in currentNode?.relations || []" :key="r" type="primary">
          {{ r }}
        </el-timeline-item>
      </el-timeline>
      <el-button type="primary" @click="notify">溯源分析占位</el-button>
    </el-drawer>

    <el-dialog v-model="ruleDialog" :title="ruleForm.id ? '编辑规则' : '新增规则'" width="500px">
      <el-form :model="ruleForm" label-width="100px">
        <el-form-item label="名称">
          <el-input v-model="ruleForm.name" />
        </el-form-item>
        <el-form-item label="SQL / 逻辑">
          <el-input v-model="ruleForm.desc" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="适用范围">
          <el-input v-model="ruleForm.scope" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="ruleForm.enabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ruleDialog = false">取消</el-button>
        <el-button type="primary" @click="saveRule">占位保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { analysisTables, relationNodes, ruleLibrary } from '@/api/mockData';
import { fakeRequest, placeHolderMessage } from '@/api/fakeRequest';

const router = useRouter();
const tables = analysisTables.map((t) => ({ name: t.name, fields: t.fields }));
const selectedTable = ref(tables[0]?.name || '');
const editingField = reactive<{ field: string; annotation: string }>({ field: '', annotation: '' });
const fieldDialogVisible = ref(false);
const nodeDrawer = ref(false);
const currentNode = ref<(typeof relationNodes)[number] | null>(null);
const rules = reactive(ruleLibrary.map((r) => ({ ...r })));
const ruleDialog = ref(false);
const ruleForm = reactive({ id: '', name: '', desc: '', scope: '', enabled: true });

const fieldRows = computed(() =>
  (tables.find((t) => t.name === selectedTable.value)?.fields || []).map((f) => ({
    field: f,
    desc: '业务字段',
    annotation: editingField.field === f ? editingField.annotation : ''
  }))
);

const go = (path: string) => router.push(path);
const notify = () => ElMessage.info(placeHolderMessage);

const editField = (row: { field: string; annotation?: string }) => {
  editingField.field = row.field;
  editingField.annotation = row.annotation || '请补充字段含义';
  fieldDialogVisible.value = true;
};

const saveField = async () => {
  await fakeRequest(true);
  fieldDialogVisible.value = false;
  ElMessage.success('已保存（占位）');
};

const viewNode = (node: (typeof relationNodes)[number]) => {
  currentNode.value = node;
  nodeDrawer.value = true;
};

const openRuleEditor = (row?: (typeof rules)[number]) => {
  if (row) {
    Object.assign(ruleForm, row);
  } else {
    Object.assign(ruleForm, { id: '', name: '', desc: '', scope: '', enabled: true });
  }
  ruleDialog.value = true;
};

const saveRule = () => {
  if (!ruleForm.id) {
    ruleForm.id = `R-${Math.floor(Math.random() * 900 + 100)}`;
    rules.push({ ...ruleForm });
  }
  ruleDialog.value = false;
  notify();
};
</script>
