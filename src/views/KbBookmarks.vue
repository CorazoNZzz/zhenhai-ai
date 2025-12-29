<template>
  <div class="page-section">
    <div class="flex-between">
      <h3 style="margin: 0">书签 / 快速导航</h3>
      <el-button size="small" @click="addBookmark">新增书签</el-button>
    </div>
    <el-table :data="bookmarkList" size="small" border style="margin-top: 8px">
      <el-table-column prop="label" label="名称" />
      <el-table-column prop="link" label="链接" />
      <el-table-column width="200">
        <template #default="{ row }">
          <el-button size="small" @click="go(row.link)">跳转</el-button>
          <el-button size="small" @click="remove(row.id)">移除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessageBox, ElMessage } from 'element-plus';
import { bookmarks as mockBookmarks } from '@/api/mockData';

const router = useRouter();
const STORAGE_KEY = 'zh_ai_proto_kb_bookmarks';
const bookmarkList = reactive(mockBookmarks.slice());

onMounted(() => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    bookmarkList.splice(0, bookmarkList.length, ...JSON.parse(stored));
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarkList));
  }
});

const persist = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarkList));
};

const go = (link: string) => {
  router.push(link);
};

const remove = (id: string) => {
  ElMessageBox.confirm('确认移除书签？', '提示').then(() => {
    const idx = bookmarkList.findIndex((b) => b.id === id);
    if (idx > -1) bookmarkList.splice(idx, 1);
    persist();
    ElMessage.success('已移除');
  });
};

const addBookmark = () => {
  ElMessageBox.prompt('输入书签名称', '新增书签', { inputValue: '镇海新书签' }).then(({ value }) => {
    bookmarkList.push({ id: `bm-${Date.now()}`, label: value, link: '/kb' });
    persist();
  });
};
</script>
