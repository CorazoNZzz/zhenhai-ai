<template>
  <div class="page-section">
    <div class="flex-between">
      <h3 style="margin: 0">数据注释体系</h3>
      <el-button @click="notify">结构解析占位</el-button>
    </div>
    <el-row :gutter="10">
      <el-col :span="12">
        <el-card>
          <div class="flex-between">
            <strong>结构解析</strong>
            <el-select v-model="table" size="small" style="width: 160px">
              <el-option v-for="t in tables" :key="t.name" :label="t.name" :value="t.name" />
            </el-select>
          </div>
          <el-table :data="fields" size="small" border style="margin-top: 8px">
            <el-table-column prop="field" label="字段" />
            <el-table-column label="注释">
              <template #default="{ row }">
                <el-input v-model="row.note" size="small" />
              </template>
            </el-table-column>
            <el-table-column width="120">
              <template #default="{ row }">
                <el-button size="small" @click="saveNote(row)">保存</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div class="flex-between">
            <strong>关系梳理</strong>
            <el-button size="small" @click="notify">导出关系图</el-button>
          </div>
          <el-timeline style="margin-top: 8px">
            <el-timeline-item
              v-for="node in relations"
              :key="node.id"
              type="primary"
              @click="selectNode(node)"
            >
              {{ node.name }}（{{ node.type }}）
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>

    <el-divider />
    <div class="flex-between">
      <h4 style="margin: 0">查询规则库</h4>
      <el-button type="primary" size="small" @click="openRule = true">新增规则</el-button>
    </div>
    <el-table :data="rules" size="small" border style="margin-top: 8px">
      <el-table-column prop="name" label="名称" />
      <el-table-column prop="scope" label="范围" />
      <el-table-column prop="desc" label="逻辑描述" />
      <el-table-column width="140">
        <template #default="{ row }">
          <el-button size="small" @click="notify">启用/停用</el-button>
          <el-button size="small" text @click="notify">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-drawer v-model="nodeDrawer" title="节点详情" size="30%">
      <p><strong>{{ currentNode?.name }}</strong></p>
      <p class="subtle">{{ currentNode?.type }}</p>
      <el-alert v-for="r in currentNode?.relations || []" :key="r" :title="r" type="info" show-icon />
      <el-button type="primary" style="margin-top: 10px" @click="notify">查询规则库</el-button>
    </el-drawer>

    <el-dialog v-model="openRule" title="新增规则" width="460px">
      <el-form label-width="100px">
        <el-form-item label="名称">
          <el-input v-model="ruleForm.name" />
        </el-form-item>
        <el-form-item label="SQL/逻辑">
          <el-input v-model="ruleForm.logic" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="openRule = false">取消</el-button>
        <el-button type="primary" @click="notify">占位保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { analysisTables, relationNodes, ruleLibrary } from '@/api/mockData';
import { fakeRequest } from '@/api/fakeRequest';

const tables = analysisTables.map((t) => ({ name: t.name, fields: t.fields }));
const table = ref(tables[0]?.name || '');
const fields = reactive(tables[0]?.fields.map((f) => ({ field: f, note: '' })) || []);
const relations = relationNodes;
const nodeDrawer = ref(false);
const currentNode = ref<typeof relations[number]>();
const rules = reactive(ruleLibrary);
const openRule = ref(false);
const ruleForm = reactive({ name: '', logic: '' });

watch(
  () => table.value,
  (val) => {
    const found = tables.find((t) => t.name === val);
    fields.splice(0, fields.length, ...(found?.fields.map((f) => ({ field: f, note: '' })) || []));
  }
);

const saveNote = async (row: { field: string; note: string }) => {
  await fakeRequest(true);
  ElMessage.success(`已保存 ${row.field} 注释（占位）`);
};

const selectNode = (node: typeof relations[number]) => {
  currentNode.value = node;
  nodeDrawer.value = true;
};

const notify = () => ElMessage.info('原型占位，可按镇海模板适配/可接入真实接口替换');
</script>
