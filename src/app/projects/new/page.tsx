'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { useProjects } from '@/contexts/ProjectContext';
import { generateProjectNumber } from '@/lib/storage';
import { createDefaultAnswers } from '@/lib/questions';
import { Project, AreaType } from '@/types';
import {
  SOURCE_CHANNELS, BUILDING_TYPES, AREA_TYPES,
  CONCERN_OPTIONS, NEXT_ACTION_OPTIONS, RESIDENTS_OPTIONS
} from '@/lib/constants';
import { ArrowLeft, ArrowRight, Check, User, Wrench, CalendarDays } from 'lucide-react';

type Step = 1 | 2 | 3;

export default function NewProjectPage() {
  const router = useRouter();
  const { addProject } = useProjects();
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState({
    customerName: '', customerPhone: '', customerEmail: '', address: '',
    sourceChannel: '', buildingType: '', residentsCount: null as number | null,
    consultant: '', desiredAreas: [] as AreaType[], mainConcern: '',
    nextAction: '', nextActionDate: '', notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateForm = (field: string, value: unknown) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const toggleArea = (area: AreaType) => {
    const updated = form.desiredAreas.includes(area)
      ? form.desiredAreas.filter(a => a !== area)
      : [...form.desiredAreas, area];
    updateForm('desiredAreas', updated);
  };

  const validateStep = (s: Step): boolean => {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (!form.sourceChannel) e.sourceChannel = '選択してください';
      if (!form.buildingType) e.buildingType = '選択してください';
      if (!form.residentsCount) e.residentsCount = '選択してください';
      if (!form.customerName.trim()) e.customerName = '入力してください';
      if (!form.consultant.trim()) e.consultant = '入力してください';
    } else if (s === 2) {
      if (!form.desiredAreas.length) e.desiredAreas = '1つ以上選択してください';
      if (!form.mainConcern) e.mainConcern = '選択してください';
    } else if (s === 3) {
      if (!form.nextAction) e.nextAction = '選択してください';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validateStep(3)) return;
    const areas = form.desiredAreas.map(areaType => ({
      id: uuidv4(), type: areaType,
      label: AREA_TYPES.find(a => a.value === areaType)?.label || areaType,
      measurements: [], existingModel: '', photos: [],
      questions: createDefaultAnswers(areaType), notes: '',
    }));
    const project: Project = {
      id: uuidv4(), projectNumber: generateProjectNumber(),
      customerName: form.customerName, customerPhone: form.customerPhone,
      customerEmail: form.customerEmail, address: form.address,
      sourceChannel: form.sourceChannel as Project['sourceChannel'],
      buildingType: form.buildingType as Project['buildingType'],
      residentsCount: form.residentsCount, consultant: form.consultant,
      desiredAreas: form.desiredAreas, mainConcern: form.mainConcern,
      nextAction: form.nextAction, nextActionDate: form.nextActionDate,
      status: '情報収集中', budget: '', preferredTiming: '', decisionMaker: '',
      deliveryRoute: '', hasCompetitor: null, competitorDetail: '',
      contractAmount: null, lostReason: '', competitorType: '',
      ourStrengths: '', competitorStrengths: '', improvementMemo: '',
      areas, photos: [],
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      createdBy: form.consultant, notes: form.notes,
    };
    addProject(project);
    router.push(`/projects/${project.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      <div className="mb-6">
        <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-3">
          <ArrowLeft className="w-4 h-4" /> 戻る
        </button>
        <h1 className="text-xl font-bold text-slate-800">新規案件登録</h1>
        <p className="text-sm text-slate-500 mt-1">質問に沿って入力するだけ、3分で完了します</p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                ${s < step ? 'bg-primary-600 text-white' : s === step ? 'bg-primary-600 text-white ring-4 ring-primary-100' : 'bg-slate-200 text-slate-500'}`}>
                {s < step ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className={`text-xs font-medium hidden sm:inline ${s === step ? 'text-primary-700' : 'text-slate-400'}`}>
                {s === 1 ? '基本情報' : s === 2 ? '工事内容' : '次アクション'}
              </span>
            </div>
          ))}
        </div>
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500" style={{ width: `${((step - 1) / 2) * 100}%` }} />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-7 animate-fade-in">
        {step === 1 && <Step1 form={form} errors={errors} updateForm={updateForm} />}
        {step === 2 && <Step2 form={form} errors={errors} updateForm={updateForm} toggleArea={toggleArea} />}
        {step === 3 && <Step3 form={form} errors={errors} updateForm={updateForm} />}
      </div>

      <div className="flex justify-between mt-6">
        {step > 1 ? (
          <button onClick={() => setStep((step - 1) as Step)} className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 btn-press">
            <ArrowLeft className="w-4 h-4" /> 前へ
          </button>
        ) : <div />}
        {step < 3 ? (
          <button onClick={() => validateStep(step) && setStep((step + 1) as Step)} className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-primary-600 rounded-xl hover:bg-primary-700 btn-press shadow-md shadow-primary-200">
            次へ <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button onClick={handleSubmit} className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl hover:from-emerald-600 hover:to-emerald-700 btn-press shadow-md shadow-emerald-200">
            <Check className="w-4 h-4" /> 登録する
          </button>
        )}
      </div>
    </div>
  );
}

function QGroup({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">{label}{required && <span className="text-red-500 ml-1">*</span>}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}
    </div>
  );
}

function SGrid({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(opt => (
        <button key={opt} type="button" onClick={() => onChange(opt)}
          className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all border
            ${value === opt ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm' : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'}`}>
          {opt}
        </button>
      ))}
    </div>
  );
}

function Step1({ form, errors, updateForm }: { form: any; errors: any; updateForm: (f: string, v: unknown) => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
        <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600"><User className="w-5 h-5" /></div>
        <div><h2 className="text-base font-semibold text-slate-800">基本情報を教えてください</h2><p className="text-sm text-slate-500">お客様と相談経路の情報を入力します</p></div>
      </div>
      <QGroup label="この案件の情報はどこから入りましたか？" required error={errors.sourceChannel}>
        <SGrid options={SOURCE_CHANNELS} value={form.sourceChannel} onChange={v => updateForm('sourceChannel', v)} />
      </QGroup>
      <QGroup label="お客様のお名前" required error={errors.customerName}>
        <input type="text" value={form.customerName} onChange={e => updateForm('customerName', e.target.value)} placeholder="例：山田太郎" className="form-input" />
      </QGroup>
      <div className="grid sm:grid-cols-2 gap-4">
        <QGroup label="電話番号"><input type="tel" value={form.customerPhone} onChange={e => updateForm('customerPhone', e.target.value)} placeholder="例：090-1234-5678" className="form-input" /></QGroup>
        <QGroup label="メールアドレス"><input type="email" value={form.customerEmail} onChange={e => updateForm('customerEmail', e.target.value)} placeholder="例：taro@example.com" className="form-input" /></QGroup>
      </div>
      <QGroup label="住所"><input type="text" value={form.address} onChange={e => updateForm('address', e.target.value)} placeholder="例：東京都新宿区..." className="form-input" /></QGroup>
      <QGroup label="建物の種類は？" required error={errors.buildingType}>
        <SGrid options={BUILDING_TYPES} value={form.buildingType} onChange={v => updateForm('buildingType', v)} />
      </QGroup>
      <QGroup label="何人でお住まいですか？" required error={errors.residentsCount}>
        <SGrid options={RESIDENTS_OPTIONS} value={form.residentsCount ? `${form.residentsCount}人` : ''} onChange={v => { const n = v === '不明' ? 0 : parseInt(v); updateForm('residentsCount', isNaN(n) ? 1 : n); }} />
      </QGroup>
      <QGroup label="相談者（担当者名）" required error={errors.consultant}>
        <input type="text" value={form.consultant} onChange={e => updateForm('consultant', e.target.value)} placeholder="例：鈴木一郎" className="form-input" />
      </QGroup>
    </div>
  );
}

function Step2({ form, errors, updateForm, toggleArea }: { form: any; errors: any; updateForm: (f: string, v: unknown) => void; toggleArea: (a: AreaType) => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
        <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600"><Wrench className="w-5 h-5" /></div>
        <div><h2 className="text-base font-semibold text-slate-800">工事の内容を教えてください</h2><p className="text-sm text-slate-500">希望する工事部位と困りごとを選択します</p></div>
      </div>
      <QGroup label="工事を希望する部位は？（複数選択可）" required error={errors.desiredAreas}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {AREA_TYPES.map(area => {
            const selected = form.desiredAreas.includes(area.value);
            return (
              <button key={area.value} type="button" onClick={() => toggleArea(area.value)}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all
                  ${selected ? 'border-primary-500 bg-primary-50 shadow-sm' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}>
                <span className="text-2xl">{area.icon}</span>
                <span className={`text-sm font-medium ${selected ? 'text-primary-700' : 'text-slate-600'}`}>{area.label}</span>
                {!area.detailed && <span className="text-[10px] text-slate-400">担当確認</span>}
                {selected && <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center"><Check className="w-3 h-3 text-white" /></div>}
              </button>
            );
          })}
        </div>
      </QGroup>
      <QGroup label="主な困りごとは？" required error={errors.mainConcern}>
        <SGrid options={CONCERN_OPTIONS} value={form.mainConcern} onChange={v => updateForm('mainConcern', v)} />
      </QGroup>
      <QGroup label="補足メモ">
        <textarea value={form.notes} onChange={e => updateForm('notes', e.target.value)} placeholder="その他気になることがあれば記入" rows={3} className="form-input resize-none" />
      </QGroup>
    </div>
  );
}

function Step3({ form, errors, updateForm }: { form: any; errors: any; updateForm: (f: string, v: unknown) => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
        <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600"><CalendarDays className="w-5 h-5" /></div>
        <div><h2 className="text-base font-semibold text-slate-800">次のアクションを決めましょう</h2><p className="text-sm text-slate-500">写真は後から追加できます</p></div>
      </div>
      <QGroup label="次のアクションは？" required error={errors.nextAction}>
        <SGrid options={NEXT_ACTION_OPTIONS} value={form.nextAction} onChange={v => updateForm('nextAction', v)} />
      </QGroup>
      <QGroup label="次アクションの期日">
        <input type="date" value={form.nextActionDate} onChange={e => updateForm('nextActionDate', e.target.value)} className="form-input" />
      </QGroup>
      <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">登録内容の確認</h3>
        <dl className="space-y-2 text-sm">
          {[
            ['お客様', form.customerName], ['発生経路', form.sourceChannel], ['建物', form.buildingType],
            ['担当者', form.consultant], ['工事部位', form.desiredAreas.map((a: AreaType) => AREA_TYPES.find(x => x.value === a)?.label).join('、')],
            ['困りごと', form.mainConcern], ['次アクション', form.nextAction],
          ].map(([l, v]) => (
            <div key={l as string} className="flex"><dt className="w-24 text-slate-500 flex-shrink-0">{l}</dt><dd className="text-slate-700 font-medium">{v || '未入力'}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  );
}
