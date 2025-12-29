<template>
  <div class="chat-wrapper">
    <section class="session-panel page-section">
      <div class="flex-between">
        <strong>会话列表</strong>
        <div class="toolbar">
          <el-button size="small" type="primary" @click="createSession">新建</el-button>
          <el-button size="small" @click="confirmClear">清空本地</el-button>
        </div>
      </div>
      <el-input v-model="sessionSearch" placeholder="搜索/重命名会话" size="small" clearable style="margin: 8px 0" />
      <el-radio-group v-model="sortKey" size="small" style="margin-bottom: 8px">
        <el-radio-button label="date">按日期</el-radio-button>
        <el-radio-button label="domain">按领域</el-radio-button>
      </el-radio-group>
      <div class="session-scroll">
        <el-empty v-if="filteredSessions.length === 0" description="暂无会话" />
        <el-card
          v-for="s in filteredSessions"
          :key="s.id"
          :class="['session-item', { active: s.id === currentId }]"
          shadow="never"
        >
          <div class="flex-between">
            <div @click="selectSession(s.id)" style="cursor: pointer">
              <div class="toolbar">
                <el-tag size="small" type="info">{{ s.domain }}</el-tag>
                <el-tag v-if="s.pinned" size="small" type="warning">置顶</el-tag>
              </div>
              <div>{{ s.title }}</div>
              <div class="subtle">{{ s.createdAt }}</div>
            </div>
            <div class="session-actions">
              <el-button text size="small" @click="togglePin(s)">{{ s.pinned ? '取消置顶' : '置顶' }}</el-button>
              <el-button text size="small" @click="renameSession(s)">重命名</el-button>
              <el-button text size="small" @click="deleteSession(s.id)">删除</el-button>
            </div>
          </div>
        </el-card>
      </div>
      <div class="page-section" style="margin-top: 10px">
        <div class="toolbar">
          <el-button size="small" @click="openExport = true">导出</el-button>
          <el-button size="small" @click="openShare = true">分享</el-button>
        </div>
        <el-input
          v-model="searchHistory"
          placeholder="搜索历史消息定位"
          size="small"
          clearable
          @keyup.enter="searchInMessages"
          style="margin-top: 8px"
        />
        <el-alert
          v-if="historyHint"
          :title="historyHint"
          type="success"
          show-icon
          closable
          @close="historyHint = ''"
          style="margin-top: 6px"
        />
      </div>
    </section>

    <section class="chat-page">
      <div class="chat-header">
        <div class="toolbar">
          <el-select v-model="selectedDomain" size="small" style="width: 180px">
            <el-option v-for="d in domains" :key="d" :label="d" :value="d" />
          </el-select>
          <el-switch v-model="inputDisabled" active-text="禁用输入" inactive-text="可输入" />
        </div>
        <div class="toolbar">
          <el-button size="small" @click="drawerVisible = true">收藏 / 引用</el-button>
          <el-button size="small" @click="openExport = true">导出</el-button>
          <el-button size="small" @click="openShare = true">分享</el-button>
        </div>
      </div>

      <div class="messages" ref="messageListRef">
        <div class="message-max" v-for="(m, idx) in currentSession?.messages || []" :key="m.timestamp + idx">
          <div class="message-item" :class="m.role">
            <div class="msg-meta">
              <el-tag size="small" :type="m.role === 'user' ? 'info' : 'success'">
                {{ m.role === 'user' ? '提问' : 'AI 回复' }}
              </el-tag>
              <span class="subtle">{{ new Date(m.timestamp).toLocaleString() }}</span>
            </div>
            <div class="message-body">{{ m.content }}</div>
            <div v-if="m.role === 'assistant'" class="msg-actions">
              <el-button size="small" text @click="copyAnswer(m.content)">复制回答</el-button>
              <el-button size="small" text @click="addFavorite(m.content)">收藏本轮</el-button>
              <el-button size="small" text @click="regenerate(idx)">重新生成</el-button>
              <el-button size="small" text @click="toggleRefs(idx)">
                {{ refCollapsed[idx] ?? true ? '展开引用' : '收起引用' }}
              </el-button>
            </div>
            <el-collapse-transition>
              <div v-if="!refCollapsed[idx] && m.refs?.length" class="refs">
                <div class="ref-item" v-for="(ref, rIdx) in m.refs" :key="ref">
                  <span>{{ ref }}</span>
                  <el-button type="text" size="small" @click="removeRef(idx, rIdx)">
                    <el-icon><Close /></el-icon>
                  </el-button>
                </div>
              </div>
            </el-collapse-transition>
          </div>
        </div>
        <div v-if="loading" class="loading-block">
          <el-skeleton :rows="3" animated />
          <p class="subtle">分析中...</p>
        </div>
      </div>

      <div class="chat-composer">
        <div class="quick-questions">
          <el-alert title="专业入口区：点击自动填充示例问题并发送" type="info" show-icon />
          <div class="quick-grid">
            <el-tag
              v-for="domain in quickDomains"
              :key="domain.name"
              type="info"
              effect="plain"
              class="quick-domain"
            >
              {{ domain.name }}
              <div class="quick-questions-list">
                <el-button
                  v-for="q in domain.questions"
                  :key="q"
                  size="small"
                  @click="applyTemplate(domain.name, q)"
                >
                  {{ q }}
                </el-button>
              </div>
            </el-tag>
          </div>
        </div>

        <div class="composer-box">
          <el-input
            v-model="input"
            type="textarea"
            :rows="3"
            placeholder="输入问题，Enter 发送，Shift+Enter 换行"
            :disabled="inputDisabled"
            @keydown.enter="handleEnter"
          />
          <div class="toolbar composer-actions">
            <el-button size="small" @click="input = ''">清空</el-button>
            <el-button size="small" @click="openExport = true">导出占位</el-button>
            <el-button size="small" @click="openShare = true">分享占位</el-button>
            <el-button size="small" type="primary" :loading="loading" @click="send">发送</el-button>
          </div>
        </div>
      </div>
    </section>

    <el-drawer v-model="drawerVisible" title="收藏 / 知识引用" size="28%" direction="rtl">
      <el-tabs v-model="drawerTab">
        <el-tab-pane label="收藏列表" name="fav">
          <el-empty v-if="favorites.length === 0" description="暂无收藏" />
          <el-timeline v-else>
            <el-timeline-item v-for="f in favorites" :key="f.id" :timestamp="new Date(f.time).toLocaleString()">
              <div>{{ f.content }}</div>
              <el-button size="small" text @click="removeFavorite(f.id)">移除</el-button>
            </el-timeline-item>
          </el-timeline>
        </el-tab-pane>
        <el-tab-pane label="知识引用与导出" name="refs">
          <div v-if="referenceList.length === 0">
            <el-empty description="暂无引用" />
          </div>
          <el-card v-for="ref in referenceList" :key="ref.key" shadow="never" style="margin-bottom: 8px">
            <div class="flex-between">
              <span>{{ ref.text }}</span>
              <el-button type="text" size="small" @click="removeRef(ref.msgIndex, ref.refIndex)">
                <el-icon><Close /></el-icon>
              </el-button>
            </div>
          </el-card>
          <el-button size="small" type="primary" @click="openExport = true">导出</el-button>
        </el-tab-pane>
      </el-tabs>
    </el-drawer>

    <el-dialog v-model="openExport" title="导出对话" width="420px">
      <el-checkbox-group v-model="exportTypes">
        <el-checkbox label="Word" />
        <el-checkbox label="PDF" />
        <el-checkbox label="图片" />
      </el-checkbox-group>
      <template #footer>
        <el-button @click="openExport = false">取消</el-button>
        <el-button type="primary" @click="doExport">占位导出</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="openShare" title="分享对话" width="420px">
      <el-input v-model="shareLink" readonly />
      <p class="subtle">复制分享链接（占位）</p>
      <template #footer>
        <el-button @click="openShare = false">关闭</el-button>
        <el-button type="primary" @click="copyAnswer(shareLink)">复制</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Close } from '@element-plus/icons-vue';
import { fakeRequest, placeHolderMessage } from '@/api/fakeRequest';
import { mockSessions, MockSession } from '@/api/mockData';

const STORAGE_KEY = 'zh_ai_proto_chat_sessions';
const FAVORITE_KEY = 'zh_ai_proto_chat_fav';

const sessions = ref<MockSession[]>([]);
const currentId = ref('');
const input = ref('');
const inputDisabled = ref(false);
const loading = ref(false);
const sessionSearch = ref('');
const sortKey = ref<'date' | 'domain'>('date');
const selectedDomain = ref('大气污染防治');
const domains = ['大气污染防治', '环评报告编制', '排污许可申请', '水污染防治标准解读', '固体废物处置规范咨询'];
const refCollapsed = ref<Record<number, boolean>>({});
const favorites = ref<{ id: string; content: string; time: number }[]>([]);
const searchHistory = ref('');
const historyHint = ref('');
const openExport = ref(false);
const openShare = ref(false);
const exportTypes = ref<string[]>(['Word']);
const shareLink = ref('https://demo.zh-ai-prototype/share/123');
const drawerVisible = ref(false);
const drawerTab = ref('fav');
const messageListRef = ref<HTMLElement | null>(null);

const quickDomains = [
  {
    name: '大气污染防治',
    desc: 'VOCs、颗粒物、氮氧化物',
    questions: ['镇海加油站油气回收标准是什么？', '夜间颗粒物突增如何溯源？']
  },
  {
    name: '环评报告编制指导',
    desc: '边界清单、敏感点、替代方案',
    questions: ['环评边界清单需要哪些内容？', '如何描述镇海化工园区敏感点避让？']
  },
  {
    name: '排污许可申请流程咨询',
    desc: '许可因子、排口信息、佐证材料',
    questions: ['变更排口需要补充哪些材料？', '许可申请的工艺描述怎么写更规范？']
  },
  {
    name: '水污染防治标准解读',
    desc: '雨污分流、在线监测、水质评价',
    questions: ['镇海河道氨氮限值是多少？', 'COD 超标如何验证取样有效性？']
  },
  {
    name: '固体废物处置规范咨询',
    desc: '危废贮存、转移联单、台账',
    questions: ['危废转移联单填写要点有哪些？', '厂内危废暂存规范的面积和标识要求？']
  }
];

const filteredSessions = computed(() => {
  const list = sessions.value
    .slice()
    .sort((a, b) => {
      if (sortKey.value === 'domain') return a.domain.localeCompare(b.domain);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .filter((s) => s.title.includes(sessionSearch.value) || s.domain.includes(sessionSearch.value));
  const pinned = list.filter((s) => s.pinned);
  const others = list.filter((s) => !s.pinned);
  return [...pinned, ...others];
});

const currentSession = computed(() => sessions.value.find((s) => s.id === currentId.value));

const loadSessions = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  sessions.value = stored ? (JSON.parse(stored) as MockSession[]) : mockSessions;
  if (sessions.value.length > 0) {
    currentId.value = sessions.value[0].id;
  }
  ensureRefCollapsed();
};

const saveSessions = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.value));
};

const loadFavorites = () => {
  const stored = localStorage.getItem(FAVORITE_KEY);
  favorites.value = stored ? JSON.parse(stored) : [];
};

onMounted(() => {
  loadSessions();
  loadFavorites();
});

watch(
  () => currentSession.value?.messages.length,
  () => scrollToBottom()
);

const selectSession = (id: string) => {
  currentId.value = id;
  ensureRefCollapsed();
};

const createSession = () => {
  const id = `s-${Date.now()}`;
  const newSession: MockSession = {
    id,
    title: '新建对话',
    domain: selectedDomain.value,
    createdAt: new Date().toISOString().slice(0, 10),
    messages: []
  };
  sessions.value.unshift(newSession);
  currentId.value = id;
  saveSessions();
  ensureRefCollapsed();
};

const deleteSession = (id: string) => {
  ElMessageBox.confirm('删除会话后无法恢复，继续？', '提示').then(() => {
    sessions.value = sessions.value.filter((s) => s.id !== id);
    if (currentId.value === id && sessions.value[0]) currentId.value = sessions.value[0].id;
    saveSessions();
  });
};

const renameSession = (session: MockSession) => {
  ElMessageBox.prompt('输入新的会话标题', '重命名', { inputValue: session.title }).then(({ value }) => {
    session.title = value || session.title;
    saveSessions();
  });
};

const togglePin = (session: MockSession) => {
  session.pinned = !session.pinned;
  saveSessions();
};

const send = async () => {
  if (loading.value || inputDisabled.value) return;
  const content = input.value.trim();
  if (!content) return;
  if (!currentSession.value) {
    createSession();
  }
  const now = Date.now();
  currentSession.value!.messages.push({ role: 'user', content, timestamp: now });
  input.value = '';
  loading.value = true;

  const reply =
    `[${selectedDomain.value}] 已根据镇海样本知识生成要点：\n` +
    `1）法规依据：结合地方规定给出办理路径。\n` +
    `2）数据核验：列出需要核查的排口/因子/文件。\n` +
    `3）风险提示：形成整改和预警建议。`;

  const res = await fakeRequest({
    content: reply,
    refs: [
      `${selectedDomain.value} 参考资料`,
      '镇海区生态环境业务知识库',
      '宁波市政务数据共享目录'
    ]
  });
  currentSession.value!.messages.push({
    role: 'assistant',
    content: res.content,
    refs: res.refs,
    timestamp: Date.now()
  });
  saveSessions();
  loading.value = false;
  ensureRefCollapsed();
  scrollToBottom();
};

const handleEnter = (e: KeyboardEvent) => {
  if (e.shiftKey) return;
  e.preventDefault();
  send();
};

const applyTemplate = (domain: string, q: string) => {
  selectedDomain.value = domain;
  input.value = q;
  send();
};

const copyAnswer = async (txt: string) => {
  await navigator.clipboard.writeText(txt);
  ElMessage.success('已复制');
};

const addFavorite = (txt: string) => {
  const item = { id: `fav-${Date.now()}`, content: txt, time: Date.now() };
  favorites.value.unshift(item);
  localStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites.value));
  ElMessage.success('已收藏到本地');
};

const regenerate = async (idx: number) => {
  if (!currentSession.value) return;
  loading.value = true;
  const res = await fakeRequest(
    `重新生成（${selectedDomain.value}）：补充替代答案，包含监管要点、数据校验和可落地措施。`,
    800
  );
  currentSession.value.messages.splice(idx + 1, 0, {
    role: 'assistant',
    content: res,
    refs: ['镇海监管经验库'],
    timestamp: Date.now()
  });
  saveSessions();
  loading.value = false;
  ensureRefCollapsed();
  scrollToBottom();
};

const confirmClear = () => {
  ElMessageBox.confirm('确认清空本地会话与收藏？', '提示').then(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(FAVORITE_KEY);
    sessions.value = [];
    favorites.value = [];
    currentId.value = '';
    historyHint.value = '';
    ElMessage.success('已清空');
  });
};

const searchInMessages = () => {
  const key = searchHistory.value.trim();
  if (!key || !currentSession.value) return;
  const hit = currentSession.value.messages.find((m) => m.content.includes(key));
  historyHint.value = hit ? `已定位到包含“${key}”的消息` : '未找到相关内容';
};

const notify = () => ElMessage.info(placeHolderMessage);

const doExport = () => {
  notify();
  openExport.value = false;
};

const ensureRefCollapsed = () => {
  if (!currentSession.value) return;
  currentSession.value.messages.forEach((_, i) => {
    if (refCollapsed.value[i] === undefined) refCollapsed.value[i] = true;
  });
};

const toggleRefs = (idx: number) => {
  refCollapsed.value[idx] = !refCollapsed.value[idx];
};

const removeRef = (msgIndex: number, refIndex: number) => {
  const msgs = currentSession.value?.messages;
  if (msgs && msgs[msgIndex]?.refs) {
    msgs[msgIndex].refs?.splice(refIndex, 1);
    saveSessions();
  }
};

const scrollToBottom = () => {
  nextTick(() => {
    if (messageListRef.value) {
      messageListRef.value.scrollTop = messageListRef.value.scrollHeight;
    }
  });
};

const referenceList = computed(() => {
  const refs: { text: string; key: string; msgIndex: number; refIndex: number }[] = [];
  currentSession.value?.messages.forEach((m, mi) => {
    m.refs?.forEach((r, ri) => {
      refs.push({ text: r, key: `${mi}-${ri}-${r}`, msgIndex: mi, refIndex: ri });
    });
  });
  return refs;
});

const removeFavorite = (id: string) => {
  const idx = favorites.value.findIndex((f) => f.id === id);
  if (idx > -1) {
    favorites.value.splice(idx, 1);
    localStorage.setItem(FAVORITE_KEY, JSON.stringify(favorites.value));
    ElMessage.success('已移除收藏');
  }
};
</script>

<style scoped>
.chat-wrapper {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 12px;
  height: calc(100vh - 64px);
  overflow: hidden;
}

.session-item {
  margin-bottom: 8px;
  border: 1px solid #e5e7eb;
}

.session-item.active {
  border-color: var(--primary-green);
  box-shadow: 0 0 0 1px rgba(63, 178, 127, 0.25);
}

.session-panel {
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.session-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.chat-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.chat-header {
  flex-shrink: 0;
  padding: 10px 16px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
}

.messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  background: #f7f8fa;
  padding: 12px 0;
}

.message-max {
  max-width: 820px;
  margin: 0 auto 12px auto;
  padding: 0 12px;
}

.message-item {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px;
  background: #fff;
}

.message-item.assistant {
  background: #f8fafc;
  border-color: #dce3eb;
}

.msg-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.message-body {
  white-space: pre-wrap;
  margin: 8px 0;
  line-height: 1.5;
}

.msg-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.refs {
  background: #eef7f2;
  border-radius: 8px;
  padding: 8px;
}

.ref-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
}

.chat-composer {
  flex-shrink: 0;
  border-top: 1px solid #e5e7eb;
  padding: 10px 16px;
  background: #fff;
}

.quick-questions {
  margin-bottom: 8px;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 8px;
  margin-top: 8px;
}

.quick-domain {
  display: block;
  width: 100%;
}

.quick-questions-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.composer-box {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 8px;
}

.composer-actions {
  justify-content: flex-end;
  margin-top: 6px;
}

.loading-block {
  text-align: center;
  padding: 16px;
}
</style>
