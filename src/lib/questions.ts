// ==========================================
// リフォーム現調ナビ - 部位別質問定義
// ==========================================

import { AreaType, QuestionAnswer } from '@/types';

export interface QuestionDef {
  questionId: string;
  question: string;
  type: 'select' | 'text' | 'number';
  options?: string[];
  placeholder?: string;
}

// --- トイレ質問 ---
const toiletQuestions: QuestionDef[] = [
  {
    questionId: 'toilet_type',
    question: '現在のトイレのタイプは？',
    type: 'select',
    options: ['組み合わせ便器', '一体型トイレ', 'タンクレストイレ', '和式', '不明'],
  },
  {
    questionId: 'toilet_flush',
    question: '水を流す方式は？',
    type: 'select',
    options: ['レバー式', 'ボタン式', 'センサー式', '不明'],
  },
  {
    questionId: 'toilet_seat',
    question: '温水洗浄便座（ウォシュレット等）はついていますか？',
    type: 'select',
    options: ['ついている', 'ついていない', '不明'],
  },
  {
    questionId: 'toilet_floor',
    question: '床の素材は？',
    type: 'select',
    options: ['クッションフロア', 'タイル', 'フローリング', '不明'],
  },
  {
    questionId: 'toilet_wall',
    question: '壁の状態は？',
    type: 'select',
    options: ['クロス（壁紙）', 'タイル', '板張り', '不明'],
  },
  {
    questionId: 'toilet_width',
    question: 'トイレ室の横幅（cm）',
    type: 'number',
    placeholder: '例: 80',
  },
  {
    questionId: 'toilet_depth',
    question: 'トイレ室の奥行き（cm）',
    type: 'number',
    placeholder: '例: 130',
  },
  {
    questionId: 'toilet_door',
    question: 'ドアの開き方は？',
    type: 'select',
    options: ['内開き', '外開き', '引き戸', '折れ戸', '不明'],
  },
  {
    questionId: 'toilet_handrail',
    question: '手すりの設置希望は？',
    type: 'select',
    options: ['希望あり', '希望なし', '検討中', '不明'],
  },
  {
    questionId: 'toilet_step',
    question: '入口に段差はありますか？',
    type: 'select',
    options: ['段差あり', '段差なし', '不明'],
  },
  {
    questionId: 'toilet_consent',
    question: 'コンセントはありますか？',
    type: 'select',
    options: ['あり', 'なし', '不明'],
  },
  {
    questionId: 'toilet_ventilation',
    question: '換気方法は？',
    type: 'select',
    options: ['換気扇あり', '窓のみ', '換気扇＋窓', '不明'],
  },
];

// --- 洗面化粧台質問 ---
const washstandQuestions: QuestionDef[] = [
  {
    questionId: 'wash_type',
    question: '現在の洗面台のタイプは？',
    type: 'select',
    options: ['洗面化粧台（一体型）', '置き型（ボウル＋カウンター）', '壁付け洗面器', '不明'],
  },
  {
    questionId: 'wash_width',
    question: '洗面台の幅（cm）',
    type: 'number',
    placeholder: '例: 75',
  },
  {
    questionId: 'wash_height',
    question: '洗面台の高さ（cm）',
    type: 'number',
    placeholder: '例: 180',
  },
  {
    questionId: 'wash_mirror',
    question: 'ミラーキャビネットはありますか？',
    type: 'select',
    options: ['あり（一面鏡）', 'あり（三面鏡）', 'なし', '不明'],
  },
  {
    questionId: 'wash_faucet',
    question: '水栓のタイプは？',
    type: 'select',
    options: ['シングルレバー', '2ハンドル', 'シャワー付き', '不明'],
  },
  {
    questionId: 'wash_storage',
    question: '収納は足りていますか？',
    type: 'select',
    options: ['足りている', '不足', '大幅に不足', '不明'],
  },
  {
    questionId: 'wash_floor',
    question: '床の素材は？',
    type: 'select',
    options: ['クッションフロア', 'タイル', 'フローリング', '不明'],
  },
  {
    questionId: 'wash_consent',
    question: 'コンセントの数は足りていますか？',
    type: 'select',
    options: ['足りている', '不足', '不明'],
  },
  {
    questionId: 'wash_laundry',
    question: '洗濯機置き場は近くにありますか？',
    type: 'select',
    options: ['隣接している', '同じ部屋にある', '別の場所', '不明'],
  },
  {
    questionId: 'wash_drain',
    question: '排水の位置は？',
    type: 'select',
    options: ['壁排水', '床排水', '不明'],
  },
];

// --- 浴室質問 ---
const bathroomQuestions: QuestionDef[] = [
  {
    questionId: 'bath_type',
    question: '浴室のタイプは？',
    type: 'select',
    options: ['ユニットバス（システムバス）', 'タイル在来浴室', '3点ユニット（トイレ一体型）', '不明'],
  },
  {
    questionId: 'bath_size',
    question: '浴室のサイズ（規格）は？',
    type: 'select',
    options: ['1216（0.75坪）', '1316（0.75坪ワイド）', '1616（1坪）', '1618（1.25坪）', '1620（1.25坪ワイド）', '不明・その他'],
  },
  {
    questionId: 'bath_tub',
    question: '浴槽の形状は？',
    type: 'select',
    options: ['ストレート浴槽', 'ワイド浴槽', 'コーナー浴槽', '不明'],
  },
  {
    questionId: 'bath_faucet',
    question: '水栓のタイプは？',
    type: 'select',
    options: ['サーモスタット式', '2ハンドル式', 'シングルレバー', '不明'],
  },
  {
    questionId: 'bath_shower',
    question: 'シャワーの状態は？',
    type: 'select',
    options: ['問題なし', '水漏れあり', '水圧が弱い', '交換希望', '不明'],
  },
  {
    questionId: 'bath_ventilation',
    question: '換気の方法は？',
    type: 'select',
    options: ['換気扇のみ', '窓のみ', '換気扇＋窓', '浴室乾燥機', '不明'],
  },
  {
    questionId: 'bath_window',
    question: '窓はありますか？',
    type: 'select',
    options: ['あり', 'なし', '不明'],
  },
  {
    questionId: 'bath_door',
    question: 'ドアのタイプは？',
    type: 'select',
    options: ['開き戸', '折れ戸', '引き戸', '不明'],
  },
  {
    questionId: 'bath_heater',
    question: '給湯器のタイプは？',
    type: 'select',
    options: ['ガス給湯器', '電気温水器', 'エコキュート', 'エコジョーズ', '不明'],
  },
  {
    questionId: 'bath_heater_year',
    question: '給湯器の設置年数は？',
    type: 'select',
    options: ['5年未満', '5〜10年', '10〜15年', '15年以上', '不明'],
  },
  {
    questionId: 'bath_barrier',
    question: '入口の段差は？',
    type: 'select',
    options: ['段差なし（バリアフリー）', '小さい段差あり（5cm未満）', '大きい段差あり（5cm以上）', '不明'],
  },
  {
    questionId: 'bath_handrail',
    question: '手すりの設置希望は？',
    type: 'select',
    options: ['希望あり', '希望なし', '検討中', '不明'],
  },
];

// --- 質問マッピング ---

export const AREA_QUESTIONS: Record<string, QuestionDef[]> = {
  toilet: toiletQuestions,
  washstand: washstandQuestions,
  bathroom: bathroomQuestions,
};

// 部位の質問デフォルト回答を生成
export function createDefaultAnswers(areaType: AreaType): QuestionAnswer[] {
  const questions = AREA_QUESTIONS[areaType];
  if (!questions) return [];
  
  return questions.map(q => ({
    questionId: q.questionId,
    question: q.question,
    answer: '',
    type: q.type,
    options: q.options,
  }));
}
