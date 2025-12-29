<template>
  <div>
    <div class="flex-between" style="margin-bottom: 8px">
      <h2 style="margin: 0">智能知识库管理系统</h2>
      <div class="toolbar">
        <el-button size="small" @click="notify">分类导航</el-button>
        <el-button size="small" @click="goBookmarks">书签/快速导航</el-button>
        <el-button size="small" type="primary" @click="notify">知识库范围问答</el-button>
      </div>
    </div>

    <div class="page-section">
      <div class="card-grid">
        <el-card>
          <div class="flex-between">
            <strong>分类导航</strong>
            <el-tag>{{ treeData.length }} 类</el-tag>
          </div>
          <el-tree
            :data="treeData"
            :props="{ label: 'label', children: 'children' }"
            @node-click="onCategory"
            default-expand-all
            style="margin-top: 6px"
          />
        </el-card>
        <el-card>
          <div class="flex-between">
            <strong>智能检索</strong>
            <el-radio-group v-model="searchMode" size="small">
              <el-radio-button label="关键词" />
              <el-radio-button label="语义" />
            </el-radio-group>
          </div>
          <el-input
            v-model="keyword"
            placeholder="输入关键词 / 描述意图"
            clearable
            style="margin: 8px 0"
            @keyup.enter="search"
          />
          <div class="toolbar">
            <el-select v-model="filterType" size="small" placeholder="类型">
              <el-option label="全部" value="全部" />
              <el-option label="PDF" value="PDF" />
              <el-option label="Word" value="Word" />
              <el-option label="Excel" value="Excel" />
            </el-select>
            <el-select v-model="sort" size="small" placeholder="排序">
              <el-option label="更新时间" value="time" />
              <el-option label="类型" value="type" />
            </el-select>
            <el-button size="small" type="primary" @click="search">检索</el-button>
          </div>
        </el-card>
        <el-card>
          <div class="flex-between">
            <strong>统计</strong>
            <el-button size="small" @click="notify">刷新</el-button>
          </div>
          <p class="subtle">智能分类与数量统计</p>
          <el-space wrap>
            <el-tag type="success">应急预案 4</el-tag>
            <el-tag type="info">许可文件 6</el-tag>
            <el-tag type="warning">危废规范 3</el-tag>
          </el-space>
        </el-card>
      </div>
    </div>

    <div class="page-section">
      <div class="flex-between">
        <h3 style="margin: 0">文档列表</h3>
        <div class="toolbar">
          <el-button size="small" @click="openUpload = true">上传（假）</el-button>
          <el-button size="small" @click="notify">批量移动</el-button>
        </div>
      </div>
      <el-table
        :data="pagedDocs"
        border
        size="small"
        @selection-change="onSelectDocs"
        style="margin-top: 6px"
      >
        <el-table-column type="selection" width="40" />
        <el-table-column prop="title" label="标题" />
        <el-table-column prop="category" label="分类" />
        <el-table-column prop="type" label="类型" width="80" />
        <el-table-column prop="owner" label="归属" width="120" />
        <el-table-column prop="updatedAt" label="更新时间" width="120" />
        <el-table-column label="操作" width="240">
          <template #default="{ row }">
            <el-button size="small" @click="openPreview(row)">预览</el-button>
            <el-button size="small" @click="notify">移动</el-button>
            <el-button size="small" @click="notify">删除</el-button>
            <el-button size="small" @click="notify">下载</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="flex-between" style="margin-top: 8px">
        <el-button size="small" @click="openMultiQA">多文件关联问答</el-button>
        <el-pagination
          background
          layout="prev, pager, next"
          :page-size="pageSize"
          :total="docs.length"
          v-model:current-page="page"
        />
      </div>
    </div>

    <div class="page-section">
      <div class="flex-between">
        <h3 style="margin: 0">知识库范围问答</h3>
        <el-tag type="info">已限定：镇海知识库</el-tag>
      </div>
      <el-input
        v-model="qaQuestion"
        placeholder="在整个知识库中提问"
        @keyup.enter="askKnowledge"
        style="margin: 8px 0"
      />
      <el-button type="primary" :loading="qaLoading" @click="askKnowledge">提交</el-button>
      <el-alert v-if="qaAnswer" :title="qaAnswer" type="success" show-icon style="margin-top: 6px" />
    </div>

    <el-dialog v-model="uploadDialog" title="上传文档（假）" width="420px">
      <el-form label-width="120px">
        <el-form-item label="文件名">
          <el-input placeholder="输入文件名占位" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input placeholder="分类占位" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadDialog = false">取消</el-button>
        <el-button type="primary" @click="notify">上传占位</el-button>
      </template>
    </el-dialog>

    <el-drawer v-model="previewVisible" :title="previewDoc?.title" size="40%">
      <p class="subtle">{{ previewDoc?.summary }}</p>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="分类">{{ previewDoc?.category }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ previewDoc?.type }}</el-descriptions-item>
        <el-descriptions-item label="更新">{{ previewDoc?.updatedAt }}</el-descriptions-item>
      </el-descriptions>
      <div class="toolbar" style="margin-top: 10px">
        <el-button size="small" @click="openSingleQA">单个文件问答</el-button>
        <el-button size="small" @click="notify">下载占位</el-button>
      </div>
      <el-divider />
      <h4>文档预览占位</h4>
      <p>正文/摘要内容示例...</p>
    </el-drawer>

    <el-dialog v-model="singleQAVisible" title="单文件智能问答" width="520px">
      <el-input
        v-model="singleQuestion"
        placeholder="对当前文档提问"
        @keyup.enter="askSingle"
        style="margin-bottom: 8px"
      />
      <el-alert v-if="singleAnswer" :title="singleAnswer" type="success" show-icon />
      <template #footer>
        <el-button @click="singleQAVisible = false">关闭</el-button>
        <el-button type="primary" @click="askSingle">提问</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="multiQAVisible" title="多文件关联问答" width="520px">
      <p class="subtle">已选 {{ selectedDocs.length }} 个文件</p>
      <el-input v-model="multiQuestion" placeholder="输入问题" style="margin-bottom: 8px" />
      <el-alert v-if="multiAnswer" :title="multiAnswer" type="success" show-icon />
      <template #footer>
        <el-button @click="multiQAVisible = false">关闭</el-button>
        <el-button type="primary" @click="askMulti">提问</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { knowledgeDocs, bookmarks as mockBookmarks } from '@/api/mockData';
import { fakeRequest } from '@/api/fakeRequest';

const router = useRouter();
const treeData = [
  { label: '监管基础档案', children: [{ label: '排污单位' }, { label: '监测数据' }] },
  { label: '应急预案', children: [{ label: '大气' }, { label: '水环境' }] },
  { label: '固废/危废', children: [{ label: '规范指引' }] }
];
const docs = reactive(knowledgeDocs);
const searchMode = ref<'关键词' | '语义'>('关键词');
const keyword = ref('');
const filterType = ref('全部');
const sort = ref<'time' | 'type'>('time');
const page = ref(1);
const pageSize = 5;
const uploadDialog = ref(false);
const previewVisible = ref(false);
const previewDoc = ref<(typeof docs)[number]>();
const selectedDocs = ref<(typeof docs)[number][]>([]);
const qaQuestion = ref('');
const qaAnswer = ref('');
const qaLoading = ref(false);
const singleQAVisible = ref(false);
const singleQuestion = ref('');
const singleAnswer = ref('');
const multiQAVisible = ref(false);
const multiQuestion = ref('');
const multiAnswer = ref('');
const bookmarks = ref(mockBookmarks);
const selectedCategory = ref('');

const pagedDocs = computed(() => {
  const list = docs
    .filter((d) => (!keyword.value || d.title.includes(keyword.value) || d.summary.includes(keyword.value)))
    .filter((d) => filterType.value === '全部' || d.type === filterType.value)
    .filter((d) => !selectedCategory.value || d.category.includes(selectedCategory.value))
    .slice()
    .sort((a, b) => {
      if (sort.value === 'type') return a.type.localeCompare(b.type);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  const start = (page.value - 1) * pageSize;
  return list.slice(start, start + pageSize);
});

const goBookmarks = () => router.push('/kb/bookmarks');
const notify = () => ElMessage.info('原型占位，可按镇海模板适配/可接入真实接口替换');
const search = () => {
  ElMessage.success(`已按${searchMode.value}模式检索（占位）`);
};

const onCategory = (node: { label: string }) => {
  selectedCategory.value = node.label;
  page.value = 1;
};

const openPreview = (row: (typeof docs)[number]) => {
  previewDoc.value = row;
  previewVisible.value = true;
};

const onSelectDocs = (rows: (typeof docs)[number][]) => {
  selectedDocs.value = rows;
};

const openSingleQA = () => {
  singleQAVisible.value = true;
};

const askKnowledge = async () => {
  if (!qaQuestion.value) return;
  qaLoading.value = true;
  const res = await fakeRequest('已在镇海知识库范围内生成答案示例，包含引用与摘要。');
  qaAnswer.value = res;
  qaLoading.value = false;
};

const askSingle = async () => {
  const res = await fakeRequest(`基于 ${previewDoc.value?.title} 的占位回答，附引用。`);
  singleAnswer.value = res;
};

const openMultiQA = () => {
  multiQAVisible.value = true;
};

const askMulti = async () => {
  const res = await fakeRequest(`已基于 ${selectedDocs.value.length} 个文件联动生成问答占位。`);
  multiAnswer.value = res;
};
</script>
