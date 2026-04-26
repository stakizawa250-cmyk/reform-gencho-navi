// ==========================================
// リフォーム現調ナビ - 型定義
// ==========================================

// --- Enums / Union Types ---

export type ProjectStatus =
  | '相談受付'
  | '情報収集中'
  | '担当確認・再現調依頼'
  | '現調前'
  | '現調済み'
  | '見積作成中'
  | '業者見積待ち'
  | '見積提出済み'
  | '追客中・高確度'
  | '追客中・低確度'
  | '契約'
  | '施工中'
  | '完了・問題なし'
  | '完了・トラブルあり'
  | '請求済み'
  | '入金完了'
  | '失注'
  | '保留';

export type SourceChannel =
  | '店舗来店'
  | '電話問合せ'
  | 'Web問合せ'
  | '紹介'
  | 'チラシ'
  | 'レンタル顧客'
  | '既存顧客'
  | 'その他';

export type BuildingType =
  | '戸建て'
  | 'マンション'
  | 'アパート'
  | '店舗・事務所'
  | 'その他';

export type AreaType =
  | 'toilet'
  | 'washstand'
  | 'bathroom'
  | 'kitchen'
  | 'living'
  | 'exterior'
  | 'other';

export type BudgetRange =
  | '〜30万円'
  | '30〜50万円'
  | '50〜100万円'
  | '100〜200万円'
  | '200〜500万円'
  | '500万円〜'
  | '不明';

// --- Interfaces ---

export interface Measurement {
  id: string;
  label: string;
  value: string;
  unit: string;
}

export interface PhotoData {
  id: string;
  label: string;
  fileName: string;
  thumbnail: string;     // Base64 サムネイル
  blobKey: string;       // IndexedDB 参照キー
  areaId?: string;
  createdAt: string;
}

export interface QuestionAnswer {
  questionId: string;
  question: string;
  answer: string;
  type: 'select' | 'text' | 'number';
  options?: string[];
}

export interface AreaData {
  id: string;
  type: AreaType;
  label: string;
  measurements: Measurement[];
  existingModel: string;
  photos: PhotoData[];
  questions: QuestionAnswer[];
  notes: string;
}

export interface Project {
  id: string;
  // 基本情報
  projectNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;

  // 初回登録必須項目
  sourceChannel: SourceChannel | '';
  buildingType: BuildingType | '';
  residentsCount: number | null;
  consultant: string;
  desiredAreas: AreaType[];
  mainConcern: string;
  nextAction: string;
  nextActionDate: string;

  // ステータス
  status: ProjectStatus;

  // 見積準備項目
  budget: BudgetRange | '';
  preferredTiming: string;
  decisionMaker: string;
  deliveryRoute: string;
  hasCompetitor: boolean | null;
  competitorDetail: string;

  // 結果分析
  contractAmount: number | null;
  lostReason: string;
  competitorType: string;
  ourStrengths: string;
  competitorStrengths: string;
  improvementMemo: string;

  // 部位別データ
  areas: AreaData[];

  // 写真（案件レベル）
  photos: PhotoData[];

  // メタデータ
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  notes: string;
}

// --- 不足情報チェック ---

export interface CheckItem {
  id: string;
  label: string;
  category: '初回登録' | '見積準備' | '部位別' | '写真';
  field: string;
  isMet: boolean;
  areaType?: AreaType;
}

export interface CheckResult {
  totalItems: number;
  completedItems: number;
  completionRate: number;
  items: CheckItem[];
}

// --- 分析 ---

export interface AnalysisData {
  label: string;
  value: number;
  percentage?: number;
}
