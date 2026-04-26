// ==========================================
// リフォーム現調ナビ - 定数定義
// ==========================================

import { ProjectStatus, SourceChannel, BuildingType, AreaType, BudgetRange } from '@/types';

// --- ステータス定義 ---

export const PROJECT_STATUSES: { value: ProjectStatus; label: string; color: string; group: string }[] = [
  { value: '相談受付', label: '相談受付', color: '#94A3B8', group: '初期' },
  { value: '情報収集中', label: '情報収集中', color: '#60A5FA', group: '初期' },
  { value: '担当確認・再現調依頼', label: '担当確認・再現調依頼', color: '#A78BFA', group: '初期' },
  { value: '現調前', label: '現調前', color: '#38BDF8', group: '現調' },
  { value: '現調済み', label: '現調済み', color: '#2DD4BF', group: '現調' },
  { value: '見積作成中', label: '見積作成中', color: '#FBBF24', group: '見積' },
  { value: '業者見積待ち', label: '業者見積待ち', color: '#FB923C', group: '見積' },
  { value: '見積提出済み', label: '見積提出済み', color: '#34D399', group: '見積' },
  { value: '追客中・高確度', label: '追客中・高確度', color: '#F472B6', group: '追客' },
  { value: '追客中・低確度', label: '追客中・低確度', color: '#FDA4AF', group: '追客' },
  { value: '契約', label: '契約', color: '#10B981', group: '完了' },
  { value: '施工中', label: '施工中', color: '#8B5CF6', group: '施工' },
  { value: '完了・問題なし', label: '完了・問題なし', color: '#22C55E', group: '完了' },
  { value: '完了・トラブルあり', label: '完了・トラブルあり', color: '#EF4444', group: '完了' },
  { value: '請求済み', label: '請求済み', color: '#14B8A6', group: '会計' },
  { value: '入金完了', label: '入金完了', color: '#059669', group: '会計' },
  { value: '失注', label: '失注', color: '#6B7280', group: '終了' },
  { value: '保留', label: '保留', color: '#9CA3AF', group: '終了' },
];

export const getStatusColor = (status: ProjectStatus): string => {
  return PROJECT_STATUSES.find(s => s.value === status)?.color || '#94A3B8';
};

// --- 発生経路 ---

export const SOURCE_CHANNELS: SourceChannel[] = [
  '店舗来店', '電話問合せ', 'Web問合せ', '紹介',
  'チラシ', 'レンタル顧客', '既存顧客', 'その他',
];

// --- 建物種類 ---

export const BUILDING_TYPES: BuildingType[] = [
  '戸建て', 'マンション', 'アパート', '店舗・事務所', 'その他',
];

// --- 工事部位 ---

export const AREA_TYPES: { value: AreaType; label: string; icon: string; detailed: boolean }[] = [
  { value: 'toilet', label: 'トイレ', icon: '🚽', detailed: true },
  { value: 'washstand', label: '洗面化粧台', icon: '🪥', detailed: true },
  { value: 'bathroom', label: '浴室', icon: '🛁', detailed: true },
  { value: 'kitchen', label: 'キッチン', icon: '🍳', detailed: false },
  { value: 'living', label: 'リビング・居室', icon: '🛋️', detailed: false },
  { value: 'exterior', label: '外装・エクステリア', icon: '🏠', detailed: false },
  { value: 'other', label: 'その他', icon: '🔧', detailed: false },
];

export const getAreaLabel = (type: AreaType): string => {
  return AREA_TYPES.find(a => a.value === type)?.label || type;
};

export const getAreaIcon = (type: AreaType): string => {
  return AREA_TYPES.find(a => a.value === type)?.icon || '🔧';
};

// --- 予算感 ---

export const BUDGET_RANGES: BudgetRange[] = [
  '〜30万円', '30〜50万円', '50〜100万円',
  '100〜200万円', '200〜500万円', '500万円〜', '不明',
];

// --- 写真ラベル ---

export const PHOTO_LABELS: Record<AreaType, string[]> = {
  toilet: [
    'トイレ全体', '便器品番', '便座品番', '給水位置',
    'コンセント', '床の状態', '入口段差', '手すり予定位置',
  ],
  washstand: [
    '洗面台全体', '洗面台品番', '幅寸法', '給水位置',
    '排水位置', 'コンセント', '洗濯機まわり', '床の状態',
  ],
  bathroom: [
    '浴室全体', '浴槽', '水栓', '天井',
    '換気扇', '窓', 'ドアまわり', '洗面所側',
    '給湯器', '搬入経路',
  ],
  kitchen: ['キッチン全体', '既存設備', '給排水', 'コンセント'],
  living: ['部屋全体', '壁', '床', '天井', '窓'],
  exterior: ['外観全体', '屋根', '外壁', '玄関'],
  other: ['全体写真', '詳細写真'],
};

// --- 困りごと選択肢 ---

export const CONCERN_OPTIONS: string[] = [
  '古くなった・壊れた',
  '使いにくい',
  '見た目が気になる',
  '水漏れ・つまり',
  '省エネ・節水したい',
  'バリアフリーにしたい',
  '収納を増やしたい',
  '間取りを変えたい',
  'その他',
];

// --- 次アクション選択肢 ---

export const NEXT_ACTION_OPTIONS: string[] = [
  '現地調査日程調整',
  'カタログ送付',
  'ショールーム案内',
  '概算見積提示',
  '業者手配',
  '上長相談',
  '顧客検討待ち',
  '再連絡待ち',
  'その他',
];

// --- 失注理由 ---

export const LOST_REASONS: string[] = [
  '価格が高い',
  '他社に決定',
  '工事を見送り',
  '提案が合わない',
  '対応が遅い',
  '信頼性の不安',
  '時期の問題',
  '予算不足',
  'その他',
];

// --- 競合タイプ ---

export const COMPETITOR_TYPES: string[] = [
  '大手リフォーム会社',
  '地元工務店',
  'ホームセンター',
  'メーカー直販',
  'ネット系リフォーム',
  '知人・紹介業者',
  '不明',
  'その他',
];

// --- 希望時期 ---

export const TIMING_OPTIONS: string[] = [
  'すぐにでも（1ヶ月以内）',
  '2〜3ヶ月以内',
  '半年以内',
  '1年以内',
  '時期未定',
  '不明',
];

// --- 住まい人数 ---

export const RESIDENTS_OPTIONS: string[] = [
  '1人', '2人', '3人', '4人', '5人以上', '不明',
];
