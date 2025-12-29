export interface MockMessage {
  role: 'user' | 'assistant';
  content: string;
  refs?: string[];
  timestamp: number;
}

export interface MockSession {
  id: string;
  title: string;
  domain: string;
  pinned?: boolean;
  createdAt: string;
  messages: MockMessage[];
}

export interface KnowledgeDoc {
  id: string;
  title: string;
  category: string;
  type: string;
  owner: string;
  updatedAt: string;
  summary: string;
  size: string;
}

export interface CaseFile {
  id: string;
  name: string;
  status: string;
  score: number;
  ruleHits: { id: string; desc: string; threshold: string; reason: string }[];
}

export interface PermitTemplate {
  id: string;
  name: string;
  company: string;
  code: string;
  outlets: number;
  factors: string[];
}

export const mockSessions: MockSession[] = [
  {
    id: 's-001',
    title: '大气污染防治咨询',
    domain: '大气污染防治',
    pinned: true,
    createdAt: '2024-12-18',
    messages: [
      {
        role: 'user',
        content: '镇海石化园区 VOCs 在线监测数据异常，如何排查？',
        timestamp: Date.now() - 1000 * 60 * 60 * 12
      },
      {
        role: 'assistant',
        content:
          '建议先核对设备校准记录，再按排口维度查看异常时段风向/产能/工况，必要时启用移动走航。可引用《浙江省挥发性有机物整治方案（2024）》中的应急处置条款。',
        refs: ['《浙江省挥发性有机物整治方案（2024）》第3.2条', '镇海区 VOCs 监测手册'],
        timestamp: Date.now() - 1000 * 60 * 60 * 11
      }
    ]
  },
  {
    id: 's-002',
    title: '排污许可流程问答',
    domain: '排污许可申请',
    createdAt: '2024-11-02',
    messages: [
      {
        role: 'user',
        content: '排污许可证变更申请需要哪些材料？',
        timestamp: Date.now() - 1000 * 60 * 60 * 20
      },
      {
        role: 'assistant',
        content:
          '需准备变更说明、工艺调整说明、污染物排放变化量测算表、最近一次自行监测报告，附上统一社会信用代码及排口清单。',
        refs: ['排污许可申请指南（镇海版）', '宁波市排污许可管理办法'],
        timestamp: Date.now() - 1000 * 60 * 60 * 19
      }
    ]
  }
];

export const knowledgeDocs: KnowledgeDoc[] = [
  {
    id: 'kb-01',
    title: '镇海区重点排污单位名录（2024Q4）',
    category: '监管基础档案/排污单位',
    type: 'Excel',
    owner: '生态环境大队',
    updatedAt: '2024-12-20',
    summary: '包含企业名称、统一社会信用代码、排口和许可因子清单。',
    size: '1.2MB'
  },
  {
    id: 'kb-02',
    title: '重污染天气应急预案（镇海区2024版）',
    category: '应急预案/大气',
    type: 'PDF',
    owner: '应急管理组',
    updatedAt: '2024-10-12',
    summary: '包含启动条件、分级响应、企业减排清单和联动部门。',
    size: '3.4MB'
  },
  {
    id: 'kb-03',
    title: '化工园区危险废物处置规范指引',
    category: '固废/危废',
    type: 'Word',
    owner: '固废科',
    updatedAt: '2024-08-06',
    summary: '危废台账模板、五联单流转、异常预警规则。',
    size: '820KB'
  }
];

export const bookmarks = [
  { id: 'bm-1', label: '重污染天气预案', link: '/kb/bookmarks' },
  { id: 'bm-2', label: '许可规则库', link: '/permit-audit/rules' },
  { id: 'bm-3', label: '案卷质量评估', link: '/case-review/quality' }
];

export const ruleLibrary = [
  { id: 'R-001', name: 'VOCs 超标报警规则', enabled: true, scope: '石化园区', desc: '连续5分钟均值超80%阈值' },
  { id: 'R-002', name: '危废台账缺失规则', enabled: true, scope: '工业企业', desc: '月度台账缺一次即提醒' },
  { id: 'R-003', name: '许可证因子遗漏校核', enabled: false, scope: '全区', desc: '许可表中缺少应纳管控因子时提醒' }
];

export const caseFiles: CaseFile[] = [
  {
    id: 'CF-202412-01',
    name: '化工企业危废转移未备案案卷',
    status: '评查中',
    score: 76,
    ruleHits: [
      { id: 'RC-11', desc: '危废转移联单缺企业签章', threshold: '100%', reason: '附件联单缺盖章' },
      { id: 'RC-12', desc: '处罚依据引用不完整', threshold: '完整引用', reason: '未引用《浙江省固废管理办法》第18条' }
    ]
  },
  {
    id: 'CF-202412-02',
    name: '涉气排放超标行政处罚案卷',
    status: '整改中',
    score: 68,
    ruleHits: [
      { id: 'RC-21', desc: '监测报告缺质控记录', threshold: '必备', reason: '抽检表缺少质控章节' },
      { id: 'RC-22', desc: '告知书送达回证缺失', threshold: '必备', reason: '未上传送达回证扫描件' }
    ]
  }
];

export const permitTemplates: PermitTemplate[] = [
  {
    id: 'pt-1',
    name: '石化企业许可模板',
    company: '镇海石化有限公司',
    code: '91330211MA1234567X',
    outlets: 4,
    factors: ['SO2', 'NOx', 'VOCs', '颗粒物']
  },
  {
    id: 'pt-2',
    name: '危废处置许可模板',
    company: '镇海绿色环保科技有限公司',
    code: '91330211MA9876543Z',
    outlets: 2,
    factors: ['臭气浓度', '二噁英', '氨气']
  },
  {
    id: 'pt-3',
    name: '港区码头许可模板',
    company: '镇海港务集团',
    code: '91330211MA1928374K',
    outlets: 3,
    factors: ['油气挥发', 'COD', '氨氮']
  }
];

export const alerts = [
  { id: 'AL-01', name: '苯浓度接近限值', level: '高', status: '未处理', source: '石化园区 2# 排口', time: '09:20' },
  { id: 'AL-02', name: 'COD 月均上升', level: '中', status: '已处理', source: '镇海港务集团雨水口', time: '08:50' },
  { id: 'AL-03', name: '危废台账缺失', level: '高', status: '未处理', source: '绿色环保科技', time: '昨日' }
];

export const analysisTables = [
  { name: '企业基础信息表', fields: ['企业名称', '统一社会信用代码', '所属行业', '风险等级'] },
  { name: '排口因子监测表', fields: ['排口名称', '污染因子', '许可限值', '近7日均值', '是否预警'] },
  { name: '危废联单表', fields: ['转移批次', '危废类别', '重量', '去向', '联单编号'] }
];

export const relationNodes = [
  { id: 'N-1', name: '镇海石化', type: '企业', relations: ['排口 A', '排口 B'] },
  { id: 'N-2', name: '镇海绿色环保', type: '处置单位', relations: ['危废联单 2024-12-02'] },
  { id: 'N-3', name: '排污许可', type: '文档', relations: ['许可因子', '整改计划'] }
];
