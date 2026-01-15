'use client';

import { useState, useEffect, useCallback } from 'react';
import { Project, ProjectStatus, BrandingConfig } from '@/types';
import { getProject, setProject as saveProject, removeProject } from '@/lib/storage';
import { generateId } from '@/lib/utils';

export interface CreateProjectData {
  brandId: string;
  characterId: string;
  userPrompt: string;
  generatedScript: string;
  mediaAssets?: any[];
}

const DEFAULT_BRANDING_CONFIG: BrandingConfig = {
  showLogo: true,
  logoPosition: 'top-right',
  showFrame: false,
};

export function useProject() {
  const [project, setProjectState] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = getProject();
    setProjectState(stored);
    setIsLoading(false);
  }, []);

  const createProject = useCallback((data: CreateProjectData & { mediaAssets?: any[] }): Project => {
    const newProject: Project = {
      id: generateId(),
      brandId: data.brandId,
      characterId: data.characterId,
      mediaAssets: data.mediaAssets || [],
      userPrompt: data.userPrompt,
      generatedScript: data.generatedScript,
      editedScript: data.generatedScript,
      brandingConfig: DEFAULT_BRANDING_CONFIG,
      status: 'draft',
      createdAt: Date.now(),
    };

    saveProject(newProject);
    setProjectState(newProject);
    return newProject;
  }, []);

  const updateProject = useCallback((updatedProject: Project): Project => {
    saveProject(updatedProject);
    setProjectState(updatedProject);
    return updatedProject;
  }, []);

  const updateScript = useCallback((editedScript: string): Project | null => {
    if (!project) return null;

    const updatedProject: Project = {
      ...project,
      editedScript,
      status: 'script-ready' as ProjectStatus,
    };

    saveProject(updatedProject);
    setProjectState(updatedProject);
    return updatedProject;
  }, [project]);

  const updateBrandingConfig = useCallback((config: Partial<BrandingConfig>): Project | null => {
    if (!project) return null;

    const updatedProject: Project = {
      ...project,
      brandingConfig: {
        ...project.brandingConfig,
        ...config,
      },
    };

    saveProject(updatedProject);
    setProjectState(updatedProject);
    return updatedProject;
  }, [project]);

  const updateStatus = useCallback((status: ProjectStatus, paths?: { audioPath?: string; videoPath?: string; wordTimestamps?: any[] }): Project | null => {
    if (!project) return null;

    const updatedProject: Project = {
      ...project,
      status,
      ...(paths?.audioPath && { audioPath: paths.audioPath }),
      ...(paths?.videoPath && { videoPath: paths.videoPath }),
      ...(paths?.wordTimestamps && { wordTimestamps: paths.wordTimestamps }),
    };

    saveProject(updatedProject);
    setProjectState(updatedProject);
    return updatedProject;
  }, [project]);

  const clearProject = useCallback(() => {
    removeProject();
    setProjectState(null);
  }, []);

  return {
    project,
    isLoading,
    createProject,
    updateProject,
    updateScript,
    updateBrandingConfig,
    updateStatus,
    clearProject,
  };
}
