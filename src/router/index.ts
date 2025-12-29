import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import Home from '@/views/Home.vue';
import Chat from '@/views/Chat.vue';
import Analysis from '@/views/Analysis.vue';
import AnalysisMetadata from '@/views/AnalysisMetadata.vue';
import AnalysisScenes from '@/views/AnalysisScenes.vue';
import AnalysisAsk from '@/views/AnalysisAsk.vue';
import Kb from '@/views/Kb.vue';
import KbBookmarks from '@/views/KbBookmarks.vue';
import KbPersonal from '@/views/KbPersonal.vue';
import CaseReview from '@/views/CaseReview.vue';
import CaseArchive from '@/views/CaseArchive.vue';
import CaseQuality from '@/views/CaseQuality.vue';
import CaseRules from '@/views/CaseRules.vue';
import PermitAudit from '@/views/PermitAudit.vue';
import PermitRules from '@/views/PermitRules.vue';
import PermitAlerts from '@/views/PermitAlerts.vue';

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: Home },
  { path: '/chat', name: 'chat', component: Chat },
  { path: '/analysis', name: 'analysis', component: Analysis },
  { path: '/analysis/metadata', name: 'analysis-metadata', component: AnalysisMetadata },
  { path: '/analysis/scenes', name: 'analysis-scenes', component: AnalysisScenes },
  { path: '/analysis/ask', name: 'analysis-ask', component: AnalysisAsk },
  { path: '/kb', name: 'kb', component: Kb },
  { path: '/kb/bookmarks', name: 'kb-bookmarks', component: KbBookmarks },
  { path: '/kb/personal', name: 'kb-personal', component: KbPersonal },
  { path: '/case-review', name: 'case-review', component: CaseReview },
  { path: '/case-review/archive', name: 'case-archive', component: CaseArchive },
  { path: '/case-review/quality', name: 'case-quality', component: CaseQuality },
  { path: '/case-review/rules', name: 'case-rules', component: CaseRules },
  { path: '/permit-audit', name: 'permit-audit', component: PermitAudit },
  { path: '/permit-audit/rules', name: 'permit-rules', component: PermitRules },
  { path: '/permit-audit/alerts', name: 'permit-alerts', component: PermitAlerts }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
