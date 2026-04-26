'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useProjects } from '@/contexts/ProjectContext';
import { checkProject } from '@/lib/checker';
import { PROJECT_STATUSES, getStatusColor, getAreaLabel, AREA_TYPES } from '@/lib/constants';
import {
  PlusCircle, AlertTriangle, Clock, TrendingUp, Users,
  CheckCircle2, XCircle, ArrowRight, FolderOpen
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

export default function DashboardPage() {
  const { projects, isLoaded } = useProjects();

  const stats = useMemo(() => {
    if (!isLoaded) return null;

    // ステータス別件数
    const statusCounts = PROJECT_STATUSES.map(s => ({
      ...s,
      count: projects.filter(p => p.status === s.value).length,
    })).filter(s => s.count > 0);

    // 不足情報がある案件
    const projectsWithMissing = projects
      .filter(p => !['完了・問題なし', '完了・トラブルあり', '入金完了', '失注'].includes(p.status))
      .map(p => ({ project: p, check: checkProject(p) }))
      .filter(x => x.check.completionRate < 100)
      .sort((a, b) => a.check.completionRate - b.check.completionRate)
      .slice(0, 5);

    // 次アクション期限が近い
    const today = new Date();
    const upcomingActions = projects
      .filter(p => p.nextActionDate && !['完了・問題なし', '完了・トラブルあり', '入金完了', '失注'].includes(p.status))
      .map(p => ({ ...p, daysLeft: Math.ceil((new Date(p.nextActionDate).getTime() - today.getTime()) / 86400000) }))
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 5);

    // 追客中
    const highProb = projects.filter(p => p.status === '追客中・高確度');
    const lowProb = projects.filter(p => p.status === '追客中・低確度');

    // 発生経路分析
    const sourceData = projects.reduce((acc, p) => {
      if (p.sourceChannel) {
        acc[p.sourceChannel] = (acc[p.sourceChannel] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    const sourceChartData = Object.entries(sourceData).map(([label, value]) => ({ label, value }));

    // 部位分析
    const areaData = projects.reduce((acc, p) => {
      p.desiredAreas.forEach(a => {
        const label = getAreaLabel(a);
        acc[label] = (acc[label] || 0) + 1;
      });
      return acc;
    }, {} as Record<string, number>);
    const areaChartData = Object.entries(areaData).map(([label, value]) => ({ label, value }));

    return {
      total: projects.length,
      statusCounts,
      projectsWithMissing,
      upcomingActions,
      highProb,
      lowProb,
      sourceChartData,
      areaChartData,
    };
  }, [projects, isLoaded]);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-slate-400">読み込み中...</div>
      </div>
    );
  }

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">ダッシュボード</h1>
          <p className="text-sm text-slate-500 mt-1">案件の状況を一目で確認できます</p>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-primary-200 hover:shadow-lg hover:shadow-primary-300 transition-all btn-press"
        >
          <PlusCircle className="w-4 h-4" />
          新規案件登録
        </Link>
      </div>

      {projects.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center animate-fade-in">
          <div className="w-20 h-20 mx-auto bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
            <FolderOpen className="w-10 h-10 text-primary-400" />
          </div>
          <h2 className="text-lg font-semibold text-slate-700 mb-2">まだ案件がありません</h2>
          <p className="text-sm text-slate-500 mb-6">最初の案件を登録して、リフォーム現調ナビを始めましょう</p>
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors btn-press"
          >
            <PlusCircle className="w-4 h-4" />
            案件を登録する
          </Link>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <SummaryCard
              label="全案件"
              value={stats!.total}
              icon={<FolderOpen className="w-5 h-5" />}
              color="blue"
            />
            <SummaryCard
              label="追客・高確度"
              value={stats!.highProb.length}
              icon={<TrendingUp className="w-5 h-5" />}
              color="pink"
            />
            <SummaryCard
              label="追客・低確度"
              value={stats!.lowProb.length}
              icon={<Users className="w-5 h-5" />}
              color="amber"
            />
            <SummaryCard
              label="情報不足あり"
              value={stats!.projectsWithMissing.length}
              icon={<AlertTriangle className="w-5 h-5" />}
              color="red"
            />
          </div>

          {/* Status Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
            <h2 className="text-base font-semibold text-slate-700 mb-4">ステータス別件数</h2>
            <div className="flex flex-wrap gap-2">
              {stats!.statusCounts.map(s => (
                <Link
                  key={s.value}
                  href={`/projects?status=${encodeURIComponent(s.value)}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.label}
                  <span className="font-bold text-slate-800">{s.count}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid md:grid-cols-2 gap-4 md:gap-6">
            {/* Missing Info */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  情報不足の案件
                </h2>
              </div>
              {stats!.projectsWithMissing.length === 0 ? (
                <div className="text-sm text-slate-400 text-center py-6">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-400" />
                  全案件の情報が充足しています
                </div>
              ) : (
                <div className="space-y-3">
                  {stats!.projectsWithMissing.map(({ project, check }) => (
                    <Link
                      key={project.id}
                      href={`/projects/${project.id}`}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">
                          {project.customerName || project.projectNumber}
                        </div>
                        <div className="text-xs text-slate-400">
                          不足: {check.totalItems - check.completedItems}項目
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${check.completionRate}%`,
                              backgroundColor: check.completionRate >= 80 ? '#10B981' : check.completionRate >= 50 ? '#F59E0B' : '#EF4444',
                            }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-500 w-8">{check.completionRate}%</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary-500 transition-colors" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming Actions */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-700 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary-500" />
                  次アクション期限
                </h2>
              </div>
              {stats!.upcomingActions.length === 0 ? (
                <div className="text-sm text-slate-400 text-center py-6">
                  期限付きのアクションはありません
                </div>
              ) : (
                <div className="space-y-3">
                  {stats!.upcomingActions.map((p) => (
                    <Link
                      key={p.id}
                      href={`/projects/${p.id}`}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group"
                    >
                      <div className={`
                        w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0
                        ${p.daysLeft < 0 ? 'bg-red-50 text-red-600' :
                          p.daysLeft === 0 ? 'bg-amber-50 text-amber-600' :
                          p.daysLeft <= 3 ? 'bg-orange-50 text-orange-600' :
                          'bg-primary-50 text-primary-600'}
                      `}>
                        {p.daysLeft < 0 ? '期限切' : p.daysLeft === 0 ? '本日' : `${p.daysLeft}日`}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">
                          {p.customerName || p.projectNumber}
                        </div>
                        <div className="text-xs text-slate-400 truncate">{p.nextAction}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-primary-500 transition-colors" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Charts */}
          {(stats!.sourceChartData.length > 0 || stats!.areaChartData.length > 0) && (
            <div className="grid md:grid-cols-2 gap-4 md:gap-6">
              {stats!.sourceChartData.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
                  <h2 className="text-base font-semibold text-slate-700 mb-4">発生経路別</h2>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats!.sourceChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={80}
                          dataKey="value"
                          nameKey="label"
                          label={({ name, value }: any) => `${name}: ${value}`}
                          labelLine={false}
                        >
                          {stats!.sourceChartData.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
              {stats!.areaChartData.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6">
                  <h2 className="text-base font-semibold text-slate-700 mb-4">工事部位別</h2>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats!.areaChartData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis type="number" tick={{ fontSize: 12 }} />
                        <YAxis type="category" dataKey="label" width={80} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3B82F6" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SummaryCard({ label, value, icon, color }: {
  label: string; value: number; icon: React.ReactNode; color: string;
}) {
  const colorMap: Record<string, string> = {
    blue: 'bg-primary-50 text-primary-600',
    pink: 'bg-pink-50 text-pink-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    green: 'bg-emerald-50 text-emerald-600',
  };
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-5 card-hover">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[color]}`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-slate-800">{value}</div>
      <div className="text-xs text-slate-500 mt-1">{label}</div>
    </div>
  );
}
