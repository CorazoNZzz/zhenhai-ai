<template>
  <div class="page-section">
    <div class="flex-between">
      <h3 style="margin: 0">个人知识库</h3>
      <el-button size="small" type="primary" @click="openCreate = true">新建知识库</el-button>
    </div>
    <el-table :data="personalList" border size="small" style="margin-top: 8px">
      <el-table-column prop="name" label="名称" />
      <el-table-column prop="category" label="分类" />
      <el-table-column prop="permission" label="权限" />
      <el-table-column width="220">
        <template #default="{ row }">
          <el-button size="small" @click="notify">上传文档</el-button>
          <el-button size="small" @click="notify">分类</el-button>
          <el-button size="small" @click="notify">权限占位</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="openCreate" title="新建知识库" width="420px">
      <el-form label-width="100px">
        <el-form-item label="名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="范围">
          <el-input v-model="form.scope" />
        </el-form-item>
        <el-form-item label="权限">
          <el-select v-model="form.permission">
            <el-option label="仅自己" value="仅自己" />
            <el-option label="团队可见" value="团队" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="openCreate = false">取消</el-button>
        <el-button type="primary" @click="create">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';

const personalList = reactive([
  { name: '镇海应急预案个人库', category: '应急', permission: '团队可见' },
  { name: '许可办理经验库', category: '许可', permission: '仅自己' }
]);
const openCreate = ref(false);
const form = reactive({ name: '', scope: '', permission: '仅自己' });

const notify = () => ElMessage.info('原型占位，可按镇海模板适配/可接入真实接口替换');

const create = () => {
  personalList.push({ name: form.name, category: form.scope, permission: form.permission });
  openCreate.value = false;
  notify();
};
</script>
