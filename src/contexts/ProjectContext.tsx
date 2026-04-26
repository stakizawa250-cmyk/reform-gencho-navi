'use client';
// ==========================================
// リフォーム現調ナビ - プロジェクトコンテキスト
// ==========================================

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Project } from '@/types';
import { getProjects, saveProjects, saveProject as saveToStorage, deleteProject as deleteFromStorage } from '@/lib/storage';

interface ProjectState {
  projects: Project[];
  isLoaded: boolean;
}

type ProjectAction =
  | { type: 'LOAD'; payload: Project[] }
  | { type: 'ADD'; payload: Project }
  | { type: 'UPDATE'; payload: Project }
  | { type: 'DELETE'; payload: string }
  | { type: 'IMPORT'; payload: Project[] };

function projectReducer(state: ProjectState, action: ProjectAction): ProjectState {
  switch (action.type) {
    case 'LOAD':
      return { ...state, projects: action.payload, isLoaded: true };
    case 'ADD':
      return { ...state, projects: [...state.projects, action.payload] };
    case 'UPDATE':
      return {
        ...state,
        projects: state.projects.map(p =>
          p.id === action.payload.id ? action.payload : p
        ),
      };
    case 'DELETE':
      return {
        ...state,
        projects: state.projects.filter(p => p.id !== action.payload),
      };
    case 'IMPORT':
      return { ...state, projects: action.payload };
    default:
      return state;
  }
}

interface ProjectContextType {
  projects: Project[];
  isLoaded: boolean;
  addProject: (project: Project) => void;
  updateProject: (project: Project) => void;
  removeProject: (id: string) => void;
  importProjects: (projects: Project[]) => void;
  getProjectById: (id: string) => Project | undefined;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(projectReducer, { projects: [], isLoaded: false });

  useEffect(() => {
    const projects = getProjects();
    dispatch({ type: 'LOAD', payload: projects });
  }, []);

  useEffect(() => {
    if (state.isLoaded) {
      saveProjects(state.projects);
    }
  }, [state.projects, state.isLoaded]);

  const addProject = useCallback((project: Project) => {
    dispatch({ type: 'ADD', payload: project });
  }, []);

  const updateProject = useCallback((project: Project) => {
    dispatch({ type: 'UPDATE', payload: { ...project, updatedAt: new Date().toISOString() } });
  }, []);

  const removeProject = useCallback((id: string) => {
    dispatch({ type: 'DELETE', payload: id });
    deleteFromStorage(id);
  }, []);

  const importProjects = useCallback((projects: Project[]) => {
    dispatch({ type: 'IMPORT', payload: projects });
  }, []);

  const getProjectById = useCallback((id: string) => {
    return state.projects.find(p => p.id === id);
  }, [state.projects]);

  return (
    <ProjectContext.Provider
      value={{
        projects: state.projects,
        isLoaded: state.isLoaded,
        addProject,
        updateProject,
        removeProject,
        importProjects,
        getProjectById,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjects() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
}
