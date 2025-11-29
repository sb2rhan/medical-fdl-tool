// Core types for the medical AI application

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'clinician';
  createdAt: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ImageFile {
  id: string;
  file: File;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadDate: string;
  previewUrl?: string;
}

export interface TabularData {
  id: string;
  file: File;
  fileName: string;
  uploadDate: string;
  rowCount?: number;
  columnCount?: number;
}

export interface PatientData {
  id: string;
  patientId: string;
  images: ImageFile[];
  tabularData: TabularData | null;
  consentForTraining: boolean;
  uploadDate: string;
  clinicianId: string;
}

export interface FuzzyRule {
  id: string;
  ruleText: string;
  confidence: number;
  fired: boolean;
}

export interface FeatureContribution {
  featureName: string;
  contribution: number;
  value: string | number;
}

export interface ModelPrediction {
  id: string;
  patientDataId: string;
  predictionType: 'diagnosis' | 'survival' | 'classification';
  prediction: string;
  confidence: number;
  timestamp: string;
  fuzzyRules: FuzzyRule[];
  featureContributions: FeatureContribution[];
  calibrationScore?: number;
  additionalMetrics?: Record<string, number>;
}

export interface LLMProvider {
  id: string;
  name: string;
  apiKey?: string;
  enabled: boolean;
}

export type LLMProviderType = 'anthropic' | 'openai' | 'custom';

export interface LLMExplanation {
  id: string;
  predictionId: string;
  provider: LLMProviderType;
  prompt: string;
  explanation: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface PatientCase {
  id: string;
  patientId: string;
  patientName?: string;
  patientAge?: number;
  patientGender?: string;
  clinicianId: string;
  createdAt: string;
  updatedAt: string;
  patientData: PatientData[];
  predictions: ModelPrediction[];
  status: 'active' | 'completed' | 'archived';
  notes?: string;
}

export interface Feedback {
  id: string;
  predictionId: string;
  clinicianId: string;
  rating: number;
  comments: string;
  timestamp: string;
  feedbackType: 'accuracy' | 'explanation' | 'usability';
}

export interface DicomMetadata {
  patientName?: string;
  patientID?: string;
  studyDate?: string;
  modality?: string;
  studyDescription?: string;
  seriesDescription?: string;
  instanceNumber?: string;
  rows?: number;
  columns?: number;
  [key: string]: any;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}
