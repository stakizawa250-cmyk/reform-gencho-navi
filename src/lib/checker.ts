// ==========================================
// リフォーム現調ナビ - 不足情報チェックロジック
// ==========================================

import { Project, CheckItem, CheckResult, AreaType } from '@/types';
import { AREA_TYPES } from '@/lib/constants';

export function checkProject(project: Project): CheckResult {
  const items: CheckItem[] = [];

  // --- 初回登録必須項目 ---
  items.push({
    id: 'reg_source',
    label: '情報の発生経路',
    category: '初回登録',
    field: 'sourceChannel',
    isMet: !!project.sourceChannel,
  });
  items.push({
    id: 'reg_building',
    label: '建物の種類',
    category: '初回登録',
    field: 'buildingType',
    isMet: !!project.buildingType,
  });
  items.push({
    id: 'reg_residents',
    label: '住まい人数',
    category: '初回登録',
    field: 'residentsCount',
    isMet: project.residentsCount !== null && project.residentsCount > 0,
  });
  items.push({
    id: 'reg_consultant',
    label: '相談者',
    category: '初回登録',
    field: 'consultant',
    isMet: !!project.consultant,
  });
  items.push({
    id: 'reg_areas',
    label: '工事希望部位',
    category: '初回登録',
    field: 'desiredAreas',
    isMet: project.desiredAreas.length > 0,
  });
  items.push({
    id: 'reg_concern',
    label: '主な困りごと',
    category: '初回登録',
    field: 'mainConcern',
    isMet: !!project.mainConcern,
  });
  items.push({
    id: 'reg_photo',
    label: '写真1枚以上',
    category: '初回登録',
    field: 'photos',
    isMet: project.photos.length > 0 || project.areas.some(a => a.photos.length > 0),
  });
  items.push({
    id: 'reg_action',
    label: '次アクション',
    category: '初回登録',
    field: 'nextAction',
    isMet: !!project.nextAction,
  });

  // --- 見積準備項目 ---
  items.push({
    id: 'est_budget',
    label: '予算感',
    category: '見積準備',
    field: 'budget',
    isMet: !!project.budget,
  });
  items.push({
    id: 'est_timing',
    label: '希望時期',
    category: '見積準備',
    field: 'preferredTiming',
    isMet: !!project.preferredTiming,
  });
  items.push({
    id: 'est_decision',
    label: '意思決定者',
    category: '見積準備',
    field: 'decisionMaker',
    isMet: !!project.decisionMaker,
  });
  items.push({
    id: 'est_delivery',
    label: '搬入経路',
    category: '見積準備',
    field: 'deliveryRoute',
    isMet: !!project.deliveryRoute,
  });
  items.push({
    id: 'est_competitor',
    label: '競合有無',
    category: '見積準備',
    field: 'hasCompetitor',
    isMet: project.hasCompetitor !== null,
  });

  // --- 部位別チェック ---
  project.desiredAreas.forEach(areaType => {
    const areaInfo = AREA_TYPES.find(a => a.value === areaType);
    if (!areaInfo?.detailed) return;

    const area = project.areas.find(a => a.type === areaType);
    const areaLabel = areaInfo.label;

    items.push({
      id: `area_model_${areaType}`,
      label: `${areaLabel}：既存品番`,
      category: '部位別',
      field: 'existingModel',
      isMet: !!area?.existingModel,
      areaType,
    });

    items.push({
      id: `area_photo_${areaType}`,
      label: `${areaLabel}：現状写真`,
      category: '写真',
      field: 'photos',
      isMet: (area?.photos?.length || 0) > 0,
      areaType,
    });

    items.push({
      id: `area_measure_${areaType}`,
      label: `${areaLabel}：寸法`,
      category: '部位別',
      field: 'measurements',
      isMet: (area?.measurements?.length || 0) > 0,
      areaType,
    });

    // 質問回答チェック（半数以上回答しているか）
    if (area?.questions && area.questions.length > 0) {
      const answered = area.questions.filter(q => !!q.answer && q.answer !== '').length;
      items.push({
        id: `area_q_${areaType}`,
        label: `${areaLabel}：質問回答（${answered}/${area.questions.length}）`,
        category: '部位別',
        field: 'questions',
        isMet: answered >= Math.ceil(area.questions.length / 2),
        areaType,
      });
    }
  });

  const completedItems = items.filter(i => i.isMet).length;
  return {
    totalItems: items.length,
    completedItems,
    completionRate: items.length > 0 ? Math.round((completedItems / items.length) * 100) : 0,
    items,
  };
}
