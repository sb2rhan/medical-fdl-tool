import { atom } from 'recoil';
import type {
  User,
  PatientData,
  ModelPrediction,
  PatientCase,
  LLMExplanation,
  LLMProviderType,
} from '../types';

// Authentication state
export const currentUserState = atom<User | null>({
  key: 'currentUserState',
  default: null,
});

export const authTokenState = atom<string | null>({
  key: 'authTokenState',
  default: null,
});

export const isAuthenticatedState = atom<boolean>({
  key: 'isAuthenticatedState',
  default: false,
});

// Patient data state
export const currentPatientDataState = atom<PatientData | null>({
  key: 'currentPatientDataState',
  default: null,
});

export const uploadedFilesState = atom<File[]>({
  key: 'uploadedFilesState',
  default: [],
});

// Prediction state
export const currentPredictionState = atom<ModelPrediction | null>({
  key: 'currentPredictionState',
  default: null,
});

export const isPredictionLoadingState = atom<boolean>({
  key: 'isPredictionLoadingState',
  default: false,
});

// Patient cases state
export const patientCasesState = atom<PatientCase[]>({
  key: 'patientCasesState',
  default: [],
});

export const currentPatientCaseState = atom<PatientCase | null>({
  key: 'currentPatientCaseState',
  default: null,
});

// LLM state
export const llmExplanationsState = atom<LLMExplanation[]>({
  key: 'llmExplanationsState',
  default: [],
});

export const selectedLLMProviderState = atom<LLMProviderType>({
  key: 'selectedLLMProviderState',
  default: 'anthropic',
});

export const isLLMLoadingState = atom<boolean>({
  key: 'isLLMLoadingState',
  default: false,
});

// UI state
export const showDicomViewerState = atom<boolean>({
  key: 'showDicomViewerState',
  default: false,
});

export const selectedImageIndexState = atom<number>({
  key: 'selectedImageIndexState',
  default: 0,
});

export const notificationState = atom<{
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  show: boolean;
} | null>({
  key: 'notificationState',
  default: null,
});
