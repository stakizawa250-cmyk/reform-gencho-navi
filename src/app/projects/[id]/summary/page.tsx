'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useProjects } from '@/contexts/ProjectContext';
import { checkProject } from '@/lib/checker';
import { getAreaLabel, getAreaIcon, AREA_TYPES } from '@/lib/constants';
import { Project } from '@/types';
import { ArrowLeft, FileText, Printer, Copy, Check, Download } from 'lucide-react';

type Tab = 'summary' | 'hearing' | 'photos' | 'vendor' | 'reinspect' | 'estimate';

export default function SummaryPage() {
  const router = useRouter();
  const params = useParams();
  const { getProjectById } = useProjects();
  const [project, setProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('summary');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const p = getProjectById(params.id as string);
    if (p) setProject(p);
  }, [params.id, getProjectById]);

  if (!project) return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400">読み込み中...</div></div>;

  const check = checkProject(project);
  const tabs: { id: Tab; label: string }[] = [
    { id: 'summary', label: '案件概要' },
    { id: 'hearing', label: 'ヒアリングシート' },
    { id: 'photos', label: '写真台帳' },
    { id: 'vendor', label: '業者見積依頼文' },
    { id: 'reinspect', label: '再現調依頼文' },
    { id: 'estimate', label: '概算メモ' },
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getContent = (): string => {
    switch (activeTab) {
      case 'summary': return generateSummary(project);
      case 'hearing': return generateHearing(project);
      case 'vendor': return generateVendorRequest(project);
      case 'reinspect': return generateReinspectRequest(project);
      case 'estimate': return generateEstimateMemo(project);
      default: return '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => router.push(`/projects/${project.id}`)} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-2">
            <ArrowLeft className="w-4 h-4" /> 案件詳細
          </button>
          <h1 className="text-xl font-bold text-slate-800">見積準備まとめ</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => copyToClipboard(getContent())}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl border transition-all btn-press
              ${copied ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            {copied ? <><Check className="w-4 h-4" /> コピー済</> : <><Copy className="w-4 h-4" /> コピー</>}
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 btn-press">
            <Printer className="w-4 h-4" /> 印刷
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-print">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap border transition-all
              ${activeTab === tab.id ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8">
        {activeTab === 'photos' ? (
          <PhotoSheet project={project} />
        ) : (
          <pre className="whitespace-pre-wrap text-sm text-slate-700 font-sans leading-relaxed">{getContent()}</pre>
        )}
      </div>
    </div>
  );
}

function PhotoSheet({ project }: { project: Project }) {
  const allPhotos = [
    ...project.photos.map(p => ({ ...p, area: '共通' })),
    ...project.areas.flatMap(a => a.photos.map(p => ({ ...p, area: getAreaLabel(a.type) }))),
  ];
  if (allPhotos.length === 0) return <p className="text-sm text-slate-500 text-center py-8">写真がまだ登録されていません</p>;
  return (
    <div>
      <h2 className="text-lg font-bold text-slate-800 mb-4">写真台帳 - {project.customerName}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {allPhotos.map(photo => (
          <div key={photo.id} className="border border-slate-200 rounded-lg overflow-hidden">
            {photo.thumbnail && <img src={photo.thumbnail} alt={photo.label} className="w-full aspect-square object-cover" />}
            <div className="p-2 text-xs">
              <div className="font-medium text-slate-700">{photo.label || '未ラベル'}</div>
              <div className="text-slate-400">{photo.area}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function generateSummary(p: Project): string {
  return `
━━━━━━━━━━━━━━━━━━━━━━━
  案件概要シート
━━━━━━━━━━━━━━━━━━━━━━━

【案件番号】${p.projectNumber}
【ステータス】${p.status}
【登録日】${new Date(p.createdAt).toLocaleDateString('ja-JP')}

■ 顧客情報
  氏名: ${p.customerName || '未入力'}
  電話: ${p.customerPhone || '未入力'}
  メール: ${p.customerEmail || '未入力'}
  住所: ${p.address || '未入力'}

■ 建物情報
  種類: ${p.buildingType || '未入力'}
  住まい人数: ${p.residentsCount || '未入力'}

■ 案件情報
  発生経路: ${p.sourceChannel || '未入力'}
  担当者: ${p.consultant || '未入力'}
  困りごと: ${p.mainConcern || '未入力'}
  工事部位: ${p.desiredAreas.map(a => getAreaLabel(a)).join('、') || '未選択'}

■ 見積準備
  予算感: ${p.budget || '未入力'}
  希望時期: ${p.preferredTiming || '未入力'}
  意思決定者: ${p.decisionMaker || '未入力'}
  搬入経路: ${p.deliveryRoute || '未入力'}
  競合: ${p.hasCompetitor === null ? '未確認' : p.hasCompetitor ? 'あり' : 'なし'}

■ 次アクション
  内容: ${p.nextAction || '未設定'}
  期日: ${p.nextActionDate || '未設定'}

■ メモ
  ${p.notes || 'なし'}
`.trim();
}

function generateHearing(p: Project): string {
  let text = `
━━━━━━━━━━━━━━━━━━━━━━━
  現調ヒアリングシート
━━━━━━━━━━━━━━━━━━━━━━━

【${p.customerName}様】 ${p.projectNumber}
`;
  p.areas.forEach(area => {
    const info = AREA_TYPES.find(a => a.value === area.type);
    text += `\n■ ${info?.icon || ''} ${info?.label || area.type}\n`;
    text += `  既存品番: ${area.existingModel || '未確認'}\n`;
    area.questions.forEach(q => {
      text += `  ${q.question}: ${q.answer || '未回答'}\n`;
    });
    if (area.notes) text += `  メモ: ${area.notes}\n`;
  });
  return text.trim();
}

function generateVendorRequest(p: Project): string {
  return `
お世話になっております。

下記の案件について、お見積りをお願いいたします。

【案件番号】${p.projectNumber}
【現場住所】${p.address || '確認中'}
【建物種類】${p.buildingType || '確認中'}
【工事部位】${p.desiredAreas.map(a => getAreaLabel(a)).join('、')}

■ 工事概要
${p.areas.map(area => {
  const info = AREA_TYPES.find(a => a.value === area.type);
  return `  ・${info?.label}: 既存品番 ${area.existingModel || '未確認'}`;
}).join('\n')}

■ お客様ご要望
  困りごと: ${p.mainConcern || '確認中'}
  予算感: ${p.budget || '確認中'}
  希望時期: ${p.preferredTiming || '確認中'}
  搬入経路: ${p.deliveryRoute || '確認中'}

お忙しいところ恐れ入りますが、ご確認のほどよろしくお願いいたします。
`.trim();
}

function generateReinspectRequest(p: Project): string {
  const check = checkProject(p);
  const missing = check.items.filter(i => !i.isMet);
  return `
【再現調依頼】

案件番号: ${p.projectNumber}
顧客名: ${p.customerName}
住所: ${p.address || '確認中'}

以下の項目について、現地で確認をお願いいたします。

${missing.map((item, i) => `  ${i + 1}. ${item.label}`).join('\n')}

${p.notes ? `\n補足: ${p.notes}` : ''}

よろしくお願いいたします。
`.trim();
}

function generateEstimateMemo(p: Project): string {
  return `
━━━━━━━━━━━━━━━━━━━━━━━
  簡易概算メモ
━━━━━━━━━━━━━━━━━━━━━━━

【${p.customerName}様】${p.projectNumber}

■ 工事部位と概算
${p.desiredAreas.map(a => `  ・${getAreaLabel(a)}: _________円`).join('\n')}

■ 合計概算: _________円

■ 予算感: ${p.budget || '未確認'}
■ 競合: ${p.hasCompetitor === null ? '未確認' : p.hasCompetitor ? 'あり' : 'なし'}

■ 備考
  ${p.notes || ''}
`.trim();
}
