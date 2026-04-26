'use client';

import React, { useState, useRef } from 'react';
import { useProjects } from '@/contexts/ProjectContext';
import { exportData, importData } from '@/lib/storage';
import { Download, Upload, Check, AlertTriangle, User, Database } from 'lucide-react';

export default function SettingsPage() {
  const { projects, importProjects } = useProjects();
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [exportDone, setExportDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reform-navi-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportDone(true);
    setTimeout(() => setExportDone(false), 2000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      try {
        const data = JSON.parse(text);
        if (Array.isArray(data)) {
          importProjects(data);
          setImportStatus('success');
        } else {
          setImportStatus('error');
        }
      } catch {
        setImportStatus('error');
      }
      setTimeout(() => setImportStatus('idle'), 3000);
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">設定</h1>
        <p className="text-sm text-slate-500 mt-1">アプリの設定とデータ管理</p>
      </div>

      {/* App Info */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600"><User className="w-5 h-5" /></div>
          <div><h2 className="text-base font-semibold text-slate-800">アプリ情報</h2><p className="text-xs text-slate-400">リフォーム現調ナビ v1.0.0 MVP</p></div>
        </div>
        <dl className="space-y-2 text-sm">
          <div className="flex"><dt className="w-28 text-slate-500">登録案件数</dt><dd className="font-medium text-slate-700">{projects.length}件</dd></div>
          <div className="flex"><dt className="w-28 text-slate-500">データ保存先</dt><dd className="font-medium text-slate-700">ローカルストレージ</dd></div>
        </dl>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600"><Database className="w-5 h-5" /></div>
          <div><h2 className="text-base font-semibold text-slate-800">データ管理</h2><p className="text-xs text-slate-400">バックアップと復元</p></div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-slate-600 mb-2">データをJSON形式でエクスポートします。バックアップや別環境への移行に使えます。</p>
            <button onClick={handleExport}
              className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl btn-press transition-all
                ${exportDone ? 'bg-emerald-500 text-white' : 'bg-primary-600 text-white hover:bg-primary-700 shadow-md shadow-primary-200'}`}>
              {exportDone ? <><Check className="w-4 h-4" /> エクスポート完了</> : <><Download className="w-4 h-4" /> エクスポート</>}
            </button>
          </div>

          <hr className="border-slate-100" />

          <div>
            <p className="text-sm text-slate-600 mb-2">JSONファイルからデータをインポートします。<span className="text-red-500 font-medium">既存データは上書きされます。</span></p>
            <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
            <button onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 btn-press">
              <Upload className="w-4 h-4" /> インポート
            </button>
            {importStatus === 'success' && <p className="text-sm text-emerald-600 mt-2 flex items-center gap-1"><Check className="w-4 h-4" /> インポートに成功しました</p>}
            {importStatus === 'error' && <p className="text-sm text-red-600 mt-2 flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> インポートに失敗しました</p>}
          </div>
        </div>
      </div>

      {/* Warning */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-amber-800">データの取り扱いについて</h3>
            <p className="text-xs text-amber-700 mt-1 leading-relaxed">
              現在のデータはブラウザのローカルストレージに保存されています。ブラウザのデータを消去すると、案件データも失われます。
              定期的にエクスポート機能でバックアップを取ることを推奨します。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
