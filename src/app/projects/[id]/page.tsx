'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useProjects } from '@/contexts/ProjectContext';
import { checkProject } from '@/lib/checker';
import { PROJECT_STATUSES, getStatusColor, getAreaLabel, getAreaIcon, BUDGET_RANGES, TIMING_OPTIONS, AREA_TYPES } from '@/lib/constants';
import { Project, ProjectStatus } from '@/types';
import {
  ArrowLeft, Edit3, Camera, ClipboardCheck, FileText,
  AlertTriangle, CheckCircle2, ChevronRight, Save, Trash2
} from 'lucide-react';

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { getProjectById, updateProject, removeProject } = useProjects();
  const [project, setProject] = useState<Project | null>(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Project>>({});

  useEffect(() => {
    const p = getProjectById(params.id as string);
    if (p) { setProject(p); setEditForm(p); }
  }, [params.id, getProjectById]);

  if (!project) return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400">読み込み中...</div></div>;

  const check = checkProject(project);

  const handleStatusChange = (status: ProjectStatus) => {
    const updated = { ...project, status };
    updateProject(updated);
    setProject(updated);
  };

  const handleSave = () => {
    const updated = { ...project, ...editForm } as Project;
    updateProject(updated);
    setProject(updated);
    setEditing(false);
  };

  const handleDelete = () => {
    if (confirm('この案件を削除しますか？')) {
      removeProject(project.id);
      router.push('/projects');
    }
  };

  const updateEdit = (field: string, value: unknown) => setEditForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button onClick={() => router.push('/projects')} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-2">
            <ArrowLeft className="w-4 h-4" /> 案件一覧
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-slate-800">{project.customerName || '名前未登録'}</h1>
            <span className="text-xs font-mono text-slate-400">{project.projectNumber}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setEditing(!editing)} className={`px-4 py-2 text-sm font-medium rounded-xl border transition-colors btn-press ${editing ? 'bg-primary-50 border-primary-200 text-primary-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            <Edit3 className="w-4 h-4 inline mr-1.5" />{editing ? '編集中' : '編集'}
          </button>
          {editing && (
            <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold text-white bg-primary-600 rounded-xl hover:bg-primary-700 btn-press">
              <Save className="w-4 h-4 inline mr-1.5" />保存
            </button>
          )}
        </div>
      </div>

      {/* Status */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">ステータス</h2>
        <div className="flex flex-wrap gap-2">
          {PROJECT_STATUSES.map(s => (
            <button key={s.value} onClick={() => handleStatusChange(s.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border
                ${project.status === s.value ? 'border-current shadow-sm' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
              style={project.status === s.value ? { backgroundColor: s.color + '20', color: s.color, borderColor: s.color } : {}}>
              <span className="w-1.5 h-1.5 rounded-full inline-block mr-1.5" style={{ backgroundColor: project.status === s.value ? s.color : '#CBD5E1' }} />
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Info Completion */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            {check.completionRate >= 100 ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertTriangle className="w-4 h-4 text-amber-500" />}
            情報充足率
          </h2>
          <span className="text-sm font-bold" style={{ color: check.completionRate >= 80 ? '#10B981' : check.completionRate >= 50 ? '#F59E0B' : '#EF4444' }}>
            {check.completionRate}%
          </span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-3">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${check.completionRate}%`, backgroundColor: check.completionRate >= 80 ? '#10B981' : check.completionRate >= 50 ? '#F59E0B' : '#EF4444' }} />
        </div>
        {check.items.filter(i => !i.isMet).length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {check.items.filter(i => !i.isMet).map(item => (
              <span key={item.id} className="inline-flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-700 rounded-lg text-xs">
                <AlertTriangle className="w-3 h-3" /> {item.label}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: `/projects/${project.id}/areas`, icon: Edit3, label: '部位別入力', color: 'bg-primary-50 text-primary-600' },
          { href: `/projects/${project.id}/photos`, icon: Camera, label: '写真管理', color: 'bg-emerald-50 text-emerald-600' },
          { href: `/projects/${project.id}/check`, icon: ClipboardCheck, label: '不足チェック', color: 'bg-amber-50 text-amber-600' },
          { href: `/projects/${project.id}/summary`, icon: FileText, label: '見積準備まとめ', color: 'bg-violet-50 text-violet-600' },
        ].map(link => (
          <Link key={link.href} href={link.href} className="bg-white rounded-2xl border border-slate-200 p-4 card-hover group text-center">
            <div className={`w-10 h-10 ${link.color} rounded-xl flex items-center justify-center mx-auto mb-2`}>
              <link.icon className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-slate-700 group-hover:text-primary-600 transition-colors">{link.label}</span>
          </Link>
        ))}
      </div>

      {/* Detail Info */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Basic Info */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">基本情報</h2>
          <dl className="space-y-3 text-sm">
            {editing ? (
              <>
                <EditField label="顧客名" value={editForm.customerName || ''} onChange={v => updateEdit('customerName', v)} />
                <EditField label="電話番号" value={editForm.customerPhone || ''} onChange={v => updateEdit('customerPhone', v)} />
                <EditField label="住所" value={editForm.address || ''} onChange={v => updateEdit('address', v)} />
                <EditField label="相談者" value={editForm.consultant || ''} onChange={v => updateEdit('consultant', v)} />
              </>
            ) : (
              <>
                <InfoRow label="顧客名" value={project.customerName} />
                <InfoRow label="電話番号" value={project.customerPhone} />
                <InfoRow label="住所" value={project.address} />
                <InfoRow label="発生経路" value={project.sourceChannel} />
                <InfoRow label="建物" value={project.buildingType} />
                <InfoRow label="住人数" value={project.residentsCount ? `${project.residentsCount}人` : ''} />
                <InfoRow label="相談者" value={project.consultant} />
                <InfoRow label="困りごと" value={project.mainConcern} />
              </>
            )}
          </dl>
        </div>

        {/* Estimate Prep */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">見積準備情報</h2>
          <dl className="space-y-3 text-sm">
            {editing ? (
              <>
                <div>
                  <dt className="text-xs text-slate-500 mb-1">予算感</dt>
                  <select value={editForm.budget || ''} onChange={e => updateEdit('budget', e.target.value)} className="form-input text-sm">
                    <option value="">選択してください</option>
                    {BUDGET_RANGES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 mb-1">希望時期</dt>
                  <select value={editForm.preferredTiming || ''} onChange={e => updateEdit('preferredTiming', e.target.value)} className="form-input text-sm">
                    <option value="">選択してください</option>
                    {TIMING_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <EditField label="意思決定者" value={editForm.decisionMaker || ''} onChange={v => updateEdit('decisionMaker', v)} />
                <EditField label="搬入経路" value={editForm.deliveryRoute || ''} onChange={v => updateEdit('deliveryRoute', v)} />
                <div>
                  <dt className="text-xs text-slate-500 mb-1">競合有無</dt>
                  <div className="flex gap-2">
                    {[{ l: 'あり', v: true }, { l: 'なし', v: false }, { l: '不明', v: null }].map(opt => (
                      <button key={opt.l} onClick={() => updateEdit('hasCompetitor', opt.v)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                          ${editForm.hasCompetitor === opt.v ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                        {opt.l}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <InfoRow label="予算感" value={project.budget} />
                <InfoRow label="希望時期" value={project.preferredTiming} />
                <InfoRow label="意思決定者" value={project.decisionMaker} />
                <InfoRow label="搬入経路" value={project.deliveryRoute} />
                <InfoRow label="競合有無" value={project.hasCompetitor === null ? '' : project.hasCompetitor ? 'あり' : 'なし'} />
              </>
            )}
          </dl>
        </div>
      </div>

      {/* Areas */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">工事部位</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
          {project.areas.map(area => {
            const info = AREA_TYPES.find(a => a.value === area.type);
            const answered = area.questions.filter(q => q.answer).length;
            return (
              <Link key={area.id} href={`/projects/${project.id}/areas?area=${area.type}`}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors group">
                <span className="text-xl">{info?.icon || '🔧'}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-700">{info?.label || area.type}</div>
                  <div className="text-xs text-slate-400">回答: {answered}/{area.questions.length} 写真: {area.photos.length}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary-500" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Next Action */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">次アクション</h2>
        {editing ? (
          <div className="space-y-3">
            <EditField label="次アクション" value={editForm.nextAction || ''} onChange={v => updateEdit('nextAction', v)} />
            <div><dt className="text-xs text-slate-500 mb-1">期日</dt><input type="date" value={editForm.nextActionDate || ''} onChange={e => updateEdit('nextActionDate', e.target.value)} className="form-input text-sm" /></div>
          </div>
        ) : (
          <div className="text-sm">
            <span className="text-primary-600 font-medium">{project.nextAction || '未設定'}</span>
            {project.nextActionDate && <span className="text-slate-400 ml-2">期日: {project.nextActionDate}</span>}
          </div>
        )}
      </div>

      {/* Delete */}
      <div className="flex justify-end">
        <button onClick={handleDelete} className="flex items-center gap-1.5 px-4 py-2 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors">
          <Trash2 className="w-4 h-4" /> 案件を削除
        </button>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string | undefined }) {
  return (
    <div className="flex"><dt className="w-24 text-slate-500 flex-shrink-0">{label}</dt><dd className={`font-medium ${value ? 'text-slate-700' : 'text-slate-300'}`}>{value || '未入力'}</dd></div>
  );
}

function EditField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div><dt className="text-xs text-slate-500 mb-1">{label}</dt><input type="text" value={value} onChange={e => onChange(e.target.value)} className="form-input text-sm" /></div>
  );
}
