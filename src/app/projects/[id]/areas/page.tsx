'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useProjects } from '@/contexts/ProjectContext';
import { AREA_QUESTIONS } from '@/lib/questions';
import { AREA_TYPES } from '@/lib/constants';
import { Project, AreaData } from '@/types';
import { ArrowLeft, Save, Check } from 'lucide-react';

export default function AreasPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400">読み込み中...</div></div>}>
      <AreasContent />
    </Suspense>
  );
}

function AreasContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { getProjectById, updateProject } = useProjects();
  const [project, setProject] = useState<Project | null>(null);
  const [selectedArea, setSelectedArea] = useState<string>(searchParams.get('area') || '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const p = getProjectById(params.id as string);
    if (p) {
      setProject(p);
      if (!selectedArea && p.areas.length > 0) setSelectedArea(p.areas[0].type);
    }
  }, [params.id, getProjectById, selectedArea]);

  if (!project) return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400">読み込み中...</div></div>;

  const currentArea = project.areas.find(a => a.type === selectedArea);
  const areaInfo = AREA_TYPES.find(a => a.value === selectedArea);
  const questions = AREA_QUESTIONS[selectedArea] || [];

  const updateAreaField = (field: string, value: unknown) => {
    if (!currentArea) return;
    const updatedAreas = project.areas.map(a =>
      a.id === currentArea.id ? { ...a, [field]: value } : a
    );
    const updated = { ...project, areas: updatedAreas };
    setProject(updated);
  };

  const updateQuestion = (qId: string, answer: string) => {
    if (!currentArea) return;
    const updatedQuestions = currentArea.questions.map(q =>
      q.questionId === qId ? { ...q, answer } : q
    );
    updateAreaField('questions', updatedQuestions);
  };

  const handleSave = () => {
    if (project) {
      updateProject(project);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const answered = currentArea?.questions.filter(q => q.answer).length || 0;
  const total = currentArea?.questions.length || 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => router.push(`/projects/${project.id}`)} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-2">
            <ArrowLeft className="w-4 h-4" /> 案件詳細
          </button>
          <h1 className="text-xl font-bold text-slate-800">部位別入力</h1>
        </div>
        <button onClick={handleSave} className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl btn-press shadow-md transition-all ${saved ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-primary-600 text-white shadow-primary-200 hover:bg-primary-700'}`}>
          {saved ? <><Check className="w-4 h-4" /> 保存しました</> : <><Save className="w-4 h-4" /> 保存</>}
        </button>
      </div>

      {/* Area Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {project.areas.map(area => {
          const info = AREA_TYPES.find(a => a.value === area.type);
          const active = selectedArea === area.type;
          return (
            <button key={area.id} onClick={() => setSelectedArea(area.type)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all border
                ${active ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              <span>{info?.icon}</span> {info?.label}
            </button>
          );
        })}
      </div>

      {currentArea && areaInfo && (
        <div className="space-y-4">
          {/* Progress */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">回答進捗</span>
              <span className="text-sm font-bold text-primary-600">{answered}/{total}</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-primary-500 rounded-full transition-all duration-500" style={{ width: total > 0 ? `${(answered / total) * 100}%` : '0%' }} />
            </div>
          </div>

          {/* Existing Model */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">既存品番（わかれば入力）</label>
            <input type="text" value={currentArea.existingModel} onChange={e => updateAreaField('existingModel', e.target.value)}
              placeholder="例：TOTO CS230B" className="form-input" />
          </div>

          {/* Questions */}
          {questions.length > 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
              <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
                <span className="text-xl">{areaInfo.icon}</span> {areaInfo.label}の質問
              </h2>
              {questions.map((qDef, idx) => {
                const qa = currentArea.questions.find(q => q.questionId === qDef.questionId);
                const currentAnswer = qa?.answer || '';
                return (
                  <div key={qDef.questionId} className="animate-fade-in" style={{ animationDelay: `${idx * 50}ms` }}>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      <span className="text-primary-500 mr-1.5">Q{idx + 1}.</span>
                      {qDef.question}
                    </label>
                    {qDef.type === 'select' && qDef.options ? (
                      <div className="flex flex-wrap gap-2">
                        {qDef.options.map(opt => (
                          <button key={opt} type="button" onClick={() => updateQuestion(qDef.questionId, opt)}
                            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all border
                              ${currentAnswer === opt ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm' : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'}`}>
                            {opt}
                          </button>
                        ))}
                      </div>
                    ) : qDef.type === 'number' ? (
                      <div className="flex items-center gap-2">
                        <input type="number" value={currentAnswer} onChange={e => updateQuestion(qDef.questionId, e.target.value)}
                          placeholder={qDef.placeholder} className="form-input w-32" />
                        <span className="text-sm text-slate-500">cm</span>
                      </div>
                    ) : (
                      <input type="text" value={currentAnswer} onChange={e => updateQuestion(qDef.questionId, e.target.value)}
                        placeholder={qDef.placeholder} className="form-input" />
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
              <p className="text-sm text-slate-500">この部位は「担当確認・再現調依頼」として扱われます。</p>
              <p className="text-xs text-slate-400 mt-1">詳細な質問は用意されていません。メモに記入してください。</p>
            </div>
          )}

          {/* Notes */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">補足メモ</label>
            <textarea value={currentArea.notes} onChange={e => updateAreaField('notes', e.target.value)}
              placeholder="気づいたことや追加情報を記入" rows={3} className="form-input resize-none" />
          </div>
        </div>
      )}
    </div>
  );
}
