// ==========================================
// リフォーム現調ナビ - ストレージ層
// ==========================================

import { Project, PhotoData } from '@/types';
import { openDB, DBSchema, IDBPDatabase } from 'idb';

// --- localStorage ラッパー ---

const STORAGE_KEY = 'reform-navi-projects';

export function getProjects(): Project[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveProjects(projects: Project[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

export function getProject(id: string): Project | undefined {
  return getProjects().find(p => p.id === id);
}

export function saveProject(project: Project): void {
  const projects = getProjects();
  const index = projects.findIndex(p => p.id === project.id);
  if (index >= 0) {
    projects[index] = { ...project, updatedAt: new Date().toISOString() };
  } else {
    projects.push(project);
  }
  saveProjects(projects);
}

export function deleteProject(id: string): void {
  const projects = getProjects().filter(p => p.id !== id);
  saveProjects(projects);
}

// --- 案件番号生成 ---

export function generateProjectNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = (now.getMonth() + 1).toString().padStart(2, '0');
  const d = now.getDate().toString().padStart(2, '0');
  const seq = (getProjects().length + 1).toString().padStart(3, '0');
  return `RF${y}${m}${d}-${seq}`;
}

// --- IndexedDB for Photos ---

interface PhotoDBSchema extends DBSchema {
  photos: {
    key: string;
    value: {
      key: string;
      blob: Blob;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<PhotoDBSchema>> | null = null;

function getDB(): Promise<IDBPDatabase<PhotoDBSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<PhotoDBSchema>('reform-navi-photos', 1, {
      upgrade(db) {
        db.createObjectStore('photos', { keyPath: 'key' });
      },
    });
  }
  return dbPromise;
}

export async function savePhotoBlob(key: string, blob: Blob): Promise<void> {
  const db = await getDB();
  await db.put('photos', { key, blob });
}

export async function getPhotoBlob(key: string): Promise<Blob | undefined> {
  const db = await getDB();
  const result = await db.get('photos', key);
  return result?.blob;
}

export async function deletePhotoBlob(key: string): Promise<void> {
  const db = await getDB();
  await db.delete('photos', key);
}

// --- サムネイル生成 ---

export function createThumbnail(file: File, maxSize: number = 200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// --- エクスポート/インポート ---

export function exportData(): string {
  const projects = getProjects();
  return JSON.stringify(projects, null, 2);
}

export function importData(jsonString: string): boolean {
  try {
    const projects = JSON.parse(jsonString) as Project[];
    if (!Array.isArray(projects)) return false;
    saveProjects(projects);
    return true;
  } catch {
    return false;
  }
}
