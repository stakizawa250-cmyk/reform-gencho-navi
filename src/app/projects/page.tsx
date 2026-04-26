'use client';

import React, { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useProjects } from '@/contexts/ProjectContext';
import { checkProject } from '@/lib/checker';
import { PROJECT_STATUSES, getStatusColor, getAreaLabel } from '@/lib/constants';
import { Search, PlusCircle, AlertTriangle, Filter, ChevronRight } from 'lucide-react';

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400">読み込み中...</div></div>}>
      <ProjectsContent />
    </Suspense>
  );
}

function ProjectsContent() {
  const { projects, isLoaded } = useProjects();
  const searchParams = useSearchParams();
  const statusFilter = searchParams.get('status') || '';
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(statusFilter);

  const filtered = useMemo(() => {
    return projects.filter(p => {
      if (selectedStatus && p.status !== selectedStatus) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          p.customerName.toLowerCase().includes(q) ||
          p.projectNumber.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.consultant.toLowerCase().includes(q)
        );
      }
      return true;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [projects, selectedStatus, search]);

  if (!isLoaded) return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400">読み込み中...</div></div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">案件一覧</h1>
          <p className="text-sm text-slate-500 mt-1">{projects.length}件の案件</p>
        </div>
        <Link href="/projects/new" className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors btn-press shadow-md shadow-primary-200">
          <PlusCircle className="w-4 h-4" /> 新規登録
        </Link>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="顧客名、案件番号、住所で検索..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>
        <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)}
          className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 appearance-none cursor-pointer">
          <option value="">全てのステータス</option>
          {PROJECT_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {/* Project List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-sm text-slate-500">{search || selectedStatus ? '条件に一致する案件がありません' : 'まだ案件がありません'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(project => {
            const check = checkProject(project);
            return (
              <Link key={project.id} href={`/projects/${project.id}`}
                className="block bg-white rounded-2xl border border-slate-200 p-4 md:p-5 card-hover group">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-slate-400">{project.projectNumber}</span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: getStatusColor(project.status) + '20', color: getStatusColor(project.status) }}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getStatusColor(project.status) }} />
                        {project.status}
                      </span>
                      {check.completionRate < 100 && (
                        <span className="inline-flex items-center gap-1 text-xs text-amber-600">
                          <AlertTriangle className="w-3 h-3" /> 不足{check.totalItems - check.completedItems}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-slate-800 truncate">{project.customerName || '名前未登録'}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-500">
                      {project.address && <span>{project.address}</span>}
                      <span>部位: {project.desiredAreas.map(a => getAreaLabel(a)).join('、') || '未選択'}</span>
                      <span>担当: {project.consultant || '未設定'}</span>
                    </div>
                    {project.nextAction && (
                      <div className="mt-2 text-xs text-primary-600">次アクション: {project.nextAction}{project.nextActionDate ? ` (${project.nextActionDate})` : ''}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="hidden sm:block text-right">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${check.completionRate}%`, backgroundColor: check.completionRate >= 80 ? '#10B981' : check.completionRate >= 50 ? '#F59E0B' : '#EF4444' }} />
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">{check.completionRate}%</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary-500 transition-colors" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
