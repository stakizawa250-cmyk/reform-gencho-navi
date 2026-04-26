'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { useProjects } from '@/contexts/ProjectContext';
import { savePhotoBlob, createThumbnail } from '@/lib/storage';
import { PHOTO_LABELS, AREA_TYPES, getAreaLabel } from '@/lib/constants';
import { Project, PhotoData, AreaType } from '@/types';
import { ArrowLeft, Upload, X, Tag, Camera, Save, Check, Image as ImageIcon } from 'lucide-react';

export default function PhotosPage() {
  const router = useRouter();
  const params = useParams();
  const { getProjectById, updateProject } = useProjects();
  const [project, setProject] = useState<Project | null>(null);
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const p = getProjectById(params.id as string);
    if (p) setProject(p);
  }, [params.id, getProjectById]);

  if (!project) return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400">読み込み中...</div></div>;

  const handleFiles = async (files: FileList) => {
    const newPhotos: PhotoData[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const id = uuidv4();
      const blobKey = `photo-${id}`;
      const thumbnail = await createThumbnail(file);
      await savePhotoBlob(blobKey, file);
      newPhotos.push({ id, label: '', fileName: file.name, thumbnail, blobKey, createdAt: new Date().toISOString() });
    }
    if (selectedArea !== 'all') {
      const updatedAreas = project.areas.map(a =>
        a.type === selectedArea ? { ...a, photos: [...a.photos, ...newPhotos.map(p => ({ ...p, areaId: a.id }))] } : a
      );
      setProject({ ...project, areas: updatedAreas });
    } else {
      setProject({ ...project, photos: [...project.photos, ...newPhotos] });
    }
  };

  const updatePhotoLabel = (photoId: string, label: string, areaType?: string) => {
    if (areaType) {
      const updatedAreas = project.areas.map(a =>
        a.type === areaType ? { ...a, photos: a.photos.map(p => p.id === photoId ? { ...p, label } : p) } : a
      );
      setProject({ ...project, areas: updatedAreas });
    } else {
      setProject({ ...project, photos: project.photos.map(p => p.id === photoId ? { ...p, label } : p) });
    }
  };

  const removePhoto = (photoId: string, areaType?: string) => {
    if (areaType) {
      const updatedAreas = project.areas.map(a =>
        a.type === areaType ? { ...a, photos: a.photos.filter(p => p.id !== photoId) } : a
      );
      setProject({ ...project, areas: updatedAreas });
    } else {
      setProject({ ...project, photos: project.photos.filter(p => p.id !== photoId) });
    }
  };

  const handleSave = () => {
    if (project) { updateProject(project); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  };

  // Gather all photos
  const allPhotos: { photo: PhotoData; areaType?: string }[] = [
    ...project.photos.map(p => ({ photo: p })),
    ...project.areas.flatMap(a => a.photos.map(p => ({ photo: p, areaType: a.type }))),
  ];
  const filteredPhotos = selectedArea === 'all' ? allPhotos : allPhotos.filter(x => (x.areaType || 'general') === selectedArea);

  const currentLabels = selectedArea !== 'all' && PHOTO_LABELS[selectedArea as AreaType]
    ? PHOTO_LABELS[selectedArea as AreaType]
    : ['全体写真', '詳細写真', '品番', 'その他'];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => router.push(`/projects/${project.id}`)} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-2">
            <ArrowLeft className="w-4 h-4" /> 案件詳細
          </button>
          <h1 className="text-xl font-bold text-slate-800">写真・寸法管理</h1>
        </div>
        <button onClick={handleSave} className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl btn-press shadow-md transition-all ${saved ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-primary-600 text-white shadow-primary-200 hover:bg-primary-700'}`}>
          {saved ? <><Check className="w-4 h-4" /> 保存しました</> : <><Save className="w-4 h-4" /> 保存</>}
        </button>
      </div>

      {/* Area Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button onClick={() => setSelectedArea('all')}
          className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap border transition-all
            ${selectedArea === 'all' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
          すべて ({allPhotos.length})
        </button>
        {project.areas.map(a => {
          const info = AREA_TYPES.find(x => x.value === a.type);
          return (
            <button key={a.type} onClick={() => setSelectedArea(a.type)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap border transition-all
                ${selectedArea === a.type ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              {info?.icon} {info?.label} ({a.photos.length})
            </button>
          );
        })}
      </div>

      {/* Upload Area */}
      <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center hover:border-primary-400 transition-colors cursor-pointer"
        onClick={() => fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); e.stopPropagation(); }}
        onDrop={e => { e.preventDefault(); e.stopPropagation(); if (e.dataTransfer.files) handleFiles(e.dataTransfer.files); }}>
        <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={e => { if (e.target.files) handleFiles(e.target.files); }} />
        <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <Upload className="w-7 h-7 text-primary-500" />
        </div>
        <p className="text-sm font-medium text-slate-700">写真をドラッグ&ドロップ または クリックで選択</p>
        <p className="text-xs text-slate-400 mt-1">JPEG, PNG対応</p>
      </div>

      {/* Photo Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">まだ写真がありません</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredPhotos.map(({ photo, areaType }) => (
            <div key={photo.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden group animate-fade-in">
              <div className="aspect-square bg-slate-100 relative">
                {photo.thumbnail && (
                  <img src={photo.thumbnail} alt={photo.label || photo.fileName} className="w-full h-full object-cover" />
                )}
                <button onClick={() => removePhoto(photo.id, areaType)}
                  className="absolute top-2 right-2 w-7 h-7 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <X className="w-4 h-4 text-white" />
                </button>
                {areaType && (
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/50 rounded-md text-[10px] text-white">
                    {getAreaLabel(areaType as AreaType)}
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <select value={photo.label} onChange={e => updatePhotoLabel(photo.id, e.target.value, areaType)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option value="">ラベルを選択</option>
                  {currentLabels.map(l => <option key={l} value={l}>{l}</option>)}
                  <option value="その他">その他</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
