<template>
  <div class="page-section">
    <div class="flex-between">
      <h3 style="margin: 0">许可核查规则库管理</h3>
      <el-button size="small" type="primary" @click="openDialog()">新增规则</el-button>
    </div>
    <el-table :data="rules" border size="small" style="margin-top: 8px">
      <el-table-column prop="id" label="ID" width="120" />
      <el-table-column prop="name" label="名称" />
      <el-table-column prop="scope" label="适用范围" />
      <el-table-column prop="desc" label="描述" />
      <el-table-column width="140">
        <template #default="{ row }">
          <el-switch v-model="row.enabled" />
          <el-button size="small" text @click="openDialog(row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑规则' : '新增规则'" width="480px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="逻辑描述">
          <el-input v-model="form.desc" type="textarea" />
        </el-form-item>
        <el-form-item label="适用范围">
          <el-input v-model="form.scope" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">占位保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { ruleLibrary } from '@/api/mockData';
import { ElMessage } from 'element-plus';

const rules = reactive(
  ruleLibrary.map((r, i) => ({ ...r, id: `P-${i + 1}`, name: `许可规则-${r.name}` }))
);
const dialogVisible = ref(false);
const form = reactive({ id: '', name: '', desc: '', scope: '', enabled: true });

const openDialog = (row?: (typeof rules)[number]) => {
  if (row) {
    Object.assign(form, row);
  } else {
    Object.assign(form, { id: '', name: '', desc: '', scope: '', enabled: true });
  }
  dialogVisible.value = true;
};

const save = () => {
  if (!form.id) form.id = `P-${rules.length + 1}`;
  dialogVisible.value = false;
  ElMessage.success('规则已保存（占位）');
};
</script>
