'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useProjects } from '@/contexts/ProjectContext';
import { checkProject } from '@/lib/checker';
import { CheckResult } from '@/types';
import { ArrowLeft, CheckCircle2, AlertTriangle, XCircle, ChevronRight } from 'lucide-react';

export default function CheckPage() {
  const router = useRouter();
  const params = useParams();
  const { getProjectById } = useProjects();
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  const [projectId, setProjectId] = useState('');

  useEffect(() => {
    const p = getProjectById(params.id as string);
    if (p) {
      setProjectId(p.id);
      setCheckResult(checkProject(p));
    }
  }, [params.id, getProjectById]);

  if (!checkResult) return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400">読み込み中...</div></div>;

  const categories = ['初回登録', '見積準備', '部位別', '写真'] as const;
  const grouped = categories.map(cat => ({
    category: cat,
    items: checkResult.items.filter(i => i.category === cat),
    completed: checkResult.items.filter(i => i.category === cat && i.isMet).length,
    total: checkResult.items.filter(i => i.category === cat).length,
  })).filter(g => g.total > 0);

  const rateColor = checkResult.completionRate >= 80 ? '#10B981' : checkResult.completionRate >= 50 ? '#F59E0B' : '#EF4444';

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-slide-up">
      <div>
        <button onClick={() => router.push(`/projects/${projectId}`)} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-2">
          <ArrowLeft className="w-4 h-4" /> 案件詳細
        </button>
        <h1 className="text-xl font-bold text-slate-800">不足情報チェック</h1>
        <p className="text-sm text-slate-500 mt-1">見積作成前に必要な情報の充足状況を確認します</p>
      </div>

      {/* Overall */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center">
        <div className="relative w-28 h-28 mx-auto mb-4">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#E2E8F0" strokeWidth="8" />
            <circle cx="50" cy="50" r="42" fill="none" stroke={rateColor} strokeWidth="8"
              strokeDasharray={`${checkResult.completionRate * 2.64} 264`} strokeLinecap="round" className="transition-all duration-1000" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold" style={{ color: rateColor }}>{checkResult.completionRate}%</span>
          </div>
        </div>
        <p className="text-sm text-slate-600 font-medium">
          {checkResult.completedItems}/{checkResult.totalItems} 項目完了
        </p>
        {checkResult.completionRate >= 100 ? (
          <p className="text-sm text-emerald-600 mt-1 flex items-center justify-center gap-1"><CheckCircle2 className="w-4 h-4" /> すべての情報が揃っています</p>
        ) : (
          <p className="text-sm text-amber-600 mt-1 flex items-center justify-center gap-1"><AlertTriangle className="w-4 h-4" /> {checkResult.totalItems - checkResult.completedItems}項目の入力が不足しています</p>
        )}
      </div>

      {/* Category Sections */}
      {grouped.map(group => (
        <div key={group.category} className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-700">{group.category}</h2>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500" style={{
                  width: `${group.total > 0 ? (group.completed / group.total) * 100 : 0}%`,
                  backgroundColor: group.completed === group.total ? '#10B981' : '#F59E0B',
                }} />
              </div>
              <span className="text-xs text-slate-500">{group.completed}/{group.total}</span>
            </div>
          </div>
          <div className="space-y-2">
            {group.items.map(item => (
              <div key={item.id} className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${item.isMet ? 'bg-emerald-50/50' : 'bg-amber-50/50'}`}>
                {item.isMet ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                )}
                <span className={`text-sm flex-1 ${item.isMet ? 'text-slate-600' : 'text-slate-800 font-medium'}`}>
                  {item.label}
                </span>
                {!item.isMet && (
                  <Link href={getEditLink(projectId, item)} className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-0.5">
                    入力する <ChevronRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function getEditLink(projectId: string, item: { field: string; category: string; areaType?: string }): string {
  const base = `/projects/${projectId}`;
  if (item.category === '写真') return `${base}/photos`;
  if (item.category === '部位別') return `${base}/areas${item.areaType ? `?area=${item.areaType}` : ''}`;
  return base;
}
