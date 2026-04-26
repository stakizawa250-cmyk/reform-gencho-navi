'use client';

import React, { useMemo } from 'react';
import { useProjects } from '@/contexts/ProjectContext';
import { PROJECT_STATUSES, getAreaLabel, SOURCE_CHANNELS, LOST_REASONS, COMPETITOR_TYPES } from '@/lib/constants';
import { checkProject } from '@/lib/checker';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { BarChart3, TrendingDown, Users, AlertTriangle } from 'lucide-react';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16'];

export default function AnalysisPage() {
  const { projects, isLoaded } = useProjects();

  const data = useMemo(() => {
    if (!isLoaded || projects.length === 0) return null;

    // 1. 発生経路分析
    const sourceData = SOURCE_CHANNELS.map(ch => ({
      label: ch, value: projects.filter(p => p.sourceChannel === ch).length,
    })).filter(d => d.value > 0);

    // 2. 工事部位分析
    const areaMap: Record<string, number> = {};
    projects.forEach(p => p.desiredAreas.forEach(a => { areaMap[getAreaLabel(a)] = (areaMap[getAreaLabel(a)] || 0) + 1; }));
    const areaData = Object.entries(areaMap).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);

    // 3. ステータス別滞留
    const statusData = PROJECT_STATUSES.map(s => ({
      label: s.label, value: projects.filter(p => p.status === s.value).length, color: s.color,
    })).filter(d => d.value > 0);

    // 4. 失注分析
    const lostProjects = projects.filter(p => p.status === '失注');
    const lostReasons = LOST_REASONS.map(r => ({
      label: r, value: lostProjects.filter(p => p.lostReason === r).length,
    })).filter(d => d.value > 0);

    // 5. 競合分析
    const competitorData = COMPETITOR_TYPES.map(t => ({
      label: t, value: projects.filter(p => p.competitorType === t).length,
    })).filter(d => d.value > 0);

    // 6. 追客分析
    const highProb = projects.filter(p => p.status === '追客中・高確度').length;
    const lowProb = projects.filter(p => p.status === '追客中・低確度').length;

    // 7. 完了トラブル分析
    const okCount = projects.filter(p => p.status === '完了・問題なし').length;
    const troubleCount = projects.filter(p => p.status === '完了・トラブルあり').length;

    // 8. 請求・入金
    const invoiced = projects.filter(p => p.status === '請求済み').length;
    const paid = projects.filter(p => p.status === '入金完了').length;
    const contracted = projects.filter(p => p.status === '契約').length;

    // 9. 情報不足分析
    const infoRates = projects
      .filter(p => !['完了・問題なし', '完了・トラブルあり', '入金完了', '失注', '保留'].includes(p.status))
      .map(p => ({ name: p.customerName || p.projectNumber, rate: checkProject(p).completionRate }))
      .sort((a, b) => a.rate - b.rate)
      .slice(0, 10);

    return { sourceData, areaData, statusData, lostReasons, competitorData, highProb, lowProb, okCount, troubleCount, invoiced, paid, contracted, infoRates };
  }, [projects, isLoaded]);

  if (!isLoaded) return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400">読み込み中...</div></div>;

  if (!data || projects.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">分析ダッシュボード</h1>
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <BarChart3 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">案件データが登録されると分析結果が表示されます</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-slide-up">
      <h1 className="text-2xl font-bold text-slate-800">分析ダッシュボード</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MiniCard label="全案件" value={projects.length} color="blue" />
        <MiniCard label="追客・高確度" value={data.highProb} color="pink" />
        <MiniCard label="契約" value={data.contracted} color="green" />
        <MiniCard label="失注" value={projects.filter(p => p.status === '失注').length} color="gray" />
      </div>

      <div className="grid md:grid-cols-2 gap-4 md:gap-6">
        {/* Source */}
        <ChartCard title="発生経路分析">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart><Pie data={data.sourceData} cx="50%" cy="50%" innerRadius={35} outerRadius={75} dataKey="value" nameKey="label">
              {data.sourceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie><Tooltip /><Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} /></PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Area */}
        <ChartCard title="工事部位分析">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.areaData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" tick={{ fontSize: 11 }} /><YAxis type="category" dataKey="label" width={80} tick={{ fontSize: 11 }} />
              <Tooltip /><Bar dataKey="value" fill="#3B82F6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Status */}
        <ChartCard title="ステータス別滞留">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="label" tick={{ fontSize: 9 }} angle={-45} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11 }} /><Tooltip />
              <Bar dataKey="value">{data.statusData.map((d, i) => <Cell key={i} fill={d.color} />)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Lost Reasons */}
        <ChartCard title="失注理由分析">
          {data.lostReasons.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.lostReasons} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11 }} /><YAxis type="category" dataKey="label" width={90} tick={{ fontSize: 11 }} />
                <Tooltip /><Bar dataKey="value" fill="#EF4444" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        {/* Competitor */}
        <ChartCard title="競合タイプ分析">
          {data.competitorData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={data.competitorData} cx="50%" cy="50%" innerRadius={35} outerRadius={75} dataKey="value" nameKey="label">
                {data.competitorData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie><Tooltip /><Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} /></PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        {/* Completion / Trouble */}
        <ChartCard title="完了・トラブル分析">
          <div className="flex items-center justify-center h-[220px] gap-8">
            <div className="text-center"><div className="text-3xl font-bold text-emerald-500">{data.okCount}</div><div className="text-xs text-slate-500 mt-1">問題なし</div></div>
            <div className="w-px h-16 bg-slate-200" />
            <div className="text-center"><div className="text-3xl font-bold text-red-500">{data.troubleCount}</div><div className="text-xs text-slate-500 mt-1">トラブルあり</div></div>
          </div>
        </ChartCard>

        {/* Billing */}
        <ChartCard title="請求・入金状況">
          <div className="flex items-center justify-center h-[220px] gap-6">
            <div className="text-center"><div className="text-3xl font-bold text-amber-500">{data.invoiced}</div><div className="text-xs text-slate-500 mt-1">請求済み</div></div>
            <div className="w-px h-16 bg-slate-200" />
            <div className="text-center"><div className="text-3xl font-bold text-emerald-500">{data.paid}</div><div className="text-xs text-slate-500 mt-1">入金完了</div></div>
          </div>
        </ChartCard>

        {/* Info Shortage */}
        <ChartCard title="情報不足分析">
          {data.infoRates.length > 0 ? (
            <div className="space-y-2 max-h-[220px] overflow-y-auto">
              {data.infoRates.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 w-24 truncate">{item.name}</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${item.rate}%`, backgroundColor: item.rate >= 80 ? '#10B981' : item.rate >= 50 ? '#F59E0B' : '#EF4444' }} />
                  </div>
                  <span className="text-xs font-medium text-slate-600 w-8">{item.rate}%</span>
                </div>
              ))}
            </div>
          ) : <EmptyChart />}
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <h2 className="text-sm font-semibold text-slate-700 mb-4">{title}</h2>
      {children}
    </div>
  );
}

function MiniCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, string> = { blue: 'bg-primary-50 text-primary-600', pink: 'bg-pink-50 text-pink-600', green: 'bg-emerald-50 text-emerald-600', gray: 'bg-slate-100 text-slate-600' };
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4">
      <div className="text-2xl font-bold text-slate-800">{value}</div>
      <div className="text-xs text-slate-500 mt-1">{label}</div>
    </div>
  );
}

function EmptyChart() {
  return <div className="flex items-center justify-center h-[220px] text-sm text-slate-400">データがまだありません</div>;
}
