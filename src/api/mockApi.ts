// Mock API - Replace this entire file with real API calls when backend is ready
import type {
  AuthCredentials,
  AuthResponse,
  User,
  PatientData,
  ModelPrediction,
  FuzzyRule,
  FeatureContribution,
  LLMExplanation,
  LLMProviderType,
  PatientCase,
  Feedback,
  DicomMetadata,
} from '../types';

// Simulated database
class MockDatabase {
  private users: User[] = [];
  private patientData: PatientData[] = [];
  private predictions: ModelPrediction[] = [];
  private patientCases: PatientCase[] = [];
  private llmExplanations: LLMExplanation[] = [];
  private feedbacks: Feedback[] = [];
  private currentUser: User | null = null;

  constructor() {
    // Initialize with demo user
    this.users.push({
      id: 'user-1',
      email: 'clinician@hospital.com',
      name: 'Dr. Smith',
      role: 'clinician',
      createdAt: new Date().toISOString(),
    });
  }

  // User methods
  findUserByEmail(email: string): User | undefined {
    return this.users.find((u) => u.email === email);
  }

  createUser(email: string, name: string): User {
    const user: User = {
      id: `user-${Date.now()}`,
      email,
      name,
      role: 'clinician',
      createdAt: new Date().toISOString(),
    };
    this.users.push(user);
    return user;
  }

  setCurrentUser(user: User) {
    this.currentUser = user;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Patient data methods
  savePatientData(data: PatientData): PatientData {
    this.patientData.push(data);
    return data;
  }

  getPatientData(id: string): PatientData | undefined {
    return this.patientData.find((p) => p.id === id);
  }

  // Prediction methods
  savePrediction(prediction: ModelPrediction): ModelPrediction {
    this.predictions.push(prediction);
    return prediction;
  }

  getPrediction(id: string): ModelPrediction | undefined {
    return this.predictions.find((p) => p.id === id);
  }

  // Patient case methods
  savePatientCase(patientCase: PatientCase): PatientCase {
    this.patientCases.push(patientCase);
    return patientCase;
  }

  getPatientCase(id: string): PatientCase | undefined {
    return this.patientCases.find((c) => c.id === id);
  }

  getPatientCasesByClinicianId(clinicianId: string): PatientCase[] {
    return this.patientCases.filter((c) => c.clinicianId === clinicianId);
  }

  updatePatientCase(id: string, updates: Partial<PatientCase>): PatientCase | null {
    const index = this.patientCases.findIndex((c) => c.id === id);
    if (index === -1) return null;
    
    this.patientCases[index] = {
      ...this.patientCases[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return this.patientCases[index];
  }

  // LLM explanation methods
  saveLLMExplanation(explanation: LLMExplanation): LLMExplanation {
    this.llmExplanations.push(explanation);
    return explanation;
  }

  getLLMExplanationsByPredictionId(predictionId: string): LLMExplanation[] {
    return this.llmExplanations.filter((e) => e.predictionId === predictionId);
  }

  // Feedback methods
  saveFeedback(feedback: Feedback): Feedback {
    this.feedbacks.push(feedback);
    return feedback;
  }

  getFeedbackByPredictionId(predictionId: string): Feedback[] {
    return this.feedbacks.filter((f) => f.predictionId === predictionId);
  }
}

// Singleton instance
const db = new MockDatabase();

// Utility function to simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Mock API endpoints
export const mockApi = {
  // Authentication
  async login(credentials: AuthCredentials): Promise<AuthResponse> {
    await delay(800);
    
    const user = db.findUserByEmail(credentials.email);
    
    if (!user || credentials.password !== 'demo123') {
      throw new Error('Invalid credentials');
    }
    
    db.setCurrentUser(user);
    
    return {
      user,
      token: `mock-token-${Date.now()}`,
    };
  },

  async register(credentials: AuthCredentials & { name: string }): Promise<AuthResponse> {
    await delay(800);
    
    const existingUser = db.findUserByEmail(credentials.email);
    if (existingUser) {
      throw new Error('User already exists');
    }
    
    const user = db.createUser(credentials.email, credentials.name);
    db.setCurrentUser(user);
    
    return {
      user,
      token: `mock-token-${Date.now()}`,
    };
  },

  async logout(): Promise<void> {
    await delay(300);
    db.setCurrentUser(null as any);
  },

  // Patient data upload
  async uploadPatientData(data: Omit<PatientData, 'id' | 'uploadDate'>): Promise<PatientData> {
    await delay(1500);
    
    const patientData: PatientData = {
      ...data,
      id: `patient-data-${Date.now()}`,
      uploadDate: new Date().toISOString(),
    };
    
    return db.savePatientData(patientData);
  },

  // Model prediction
  async runPrediction(patientDataId: string): Promise<ModelPrediction> {
    await delay(2500); // Simulate model inference time
    
    const patientData = db.getPatientData(patientDataId);
    if (!patientData) {
      throw new Error('Patient data not found');
    }

    // Generate mock fuzzy rules
    const fuzzyRules: FuzzyRule[] = [
      {
        id: 'rule-1',
        ruleText: 'IF age is HIGH AND glucose is HIGH THEN risk = 0.78',
        confidence: 0.85,
        fired: true,
      },
      {
        id: 'rule-2',
        ruleText: 'IF BMI is MEDIUM AND blood_pressure is HIGH THEN risk = 0.62',
        confidence: 0.72,
        fired: true,
      },
      {
        id: 'rule-3',
        ruleText: 'IF cholesterol is HIGH AND smoking is TRUE THEN risk = 0.81',
        confidence: 0.91,
        fired: false,
      },
      {
        id: 'rule-4',
        ruleText: 'IF family_history is POSITIVE AND age is MEDIUM THEN risk = 0.55',
        confidence: 0.68,
        fired: true,
      },
    ];

    // Generate mock feature contributions
    const featureContributions: FeatureContribution[] = [
      { featureName: 'Age', contribution: 24.5, value: 65 },
      { featureName: 'Glucose Level', contribution: 18.3, value: 180 },
      { featureName: 'BMI', contribution: 15.7, value: 28.5 },
      { featureName: 'Blood Pressure', contribution: 14.2, value: '140/90' },
      { featureName: 'Cholesterol', contribution: 12.8, value: 240 },
      { featureName: 'Smoking History', contribution: 8.9, value: 'Yes' },
      { featureName: 'Family History', contribution: 5.6, value: 'Positive' },
    ];

    const prediction: ModelPrediction = {
      id: `prediction-${Date.now()}`,
      patientDataId,
      predictionType: 'diagnosis',
      prediction: 'High Risk - Cardiovascular Disease',
      confidence: 0.87,
      timestamp: new Date().toISOString(),
      fuzzyRules,
      featureContributions,
      calibrationScore: 0.92,
      additionalMetrics: {
        sensitivity: 0.89,
        specificity: 0.85,
        auc: 0.91,
      },
    };

    return db.savePrediction(prediction);
  },

  // LLM explanation
  async generateLLMExplanation(
    predictionId: string,
    provider: LLMProviderType
  ): Promise<LLMExplanation> {
    await delay(2000);
    
    const prediction = db.getPrediction(predictionId);
    if (!prediction) {
      throw new Error('Prediction not found');
    }

    // Generate prompt from prediction data
    const prompt = this.buildLLMPrompt(prediction);

    // Mock LLM response based on provider
    const mockResponses = {
      anthropic: `Based on the fuzzy deep learning model analysis, this patient presents with a high-risk profile for cardiovascular disease with 87% confidence.

**Key Risk Factors:**
The model identified age (24.5% contribution) and elevated glucose levels (18.3% contribution) as the primary risk indicators. The patient's age of 65 years combined with a glucose level of 180 mg/dL significantly elevates cardiovascular risk.

**Fuzzy Logic Analysis:**
Three key fuzzy rules were triggered in this assessment:
1. The combination of high age and elevated glucose indicates a 78% risk level with 85% rule confidence
2. Medium BMI (28.5) paired with high blood pressure (140/90) contributes an additional 62% risk component
3. Positive family history and medium age add a 55% risk factor

**Clinical Interpretation:**
The model's 92% calibration score suggests high reliability in this prediction. The patient would benefit from immediate cardiovascular assessment and lifestyle interventions focusing on glucose management and blood pressure control.`,
      
      openai: `This analysis indicates a HIGH RISK classification for cardiovascular disease with 87% confidence.

Primary Contributing Factors:
- Age: 65 years (24.5% model contribution)
- Elevated glucose: 180 mg/dL (18.3% contribution)
- BMI: 28.5 (15.7% contribution)
- Blood pressure: 140/90 (14.2% contribution)

The fuzzy logic system activated multiple risk rules, with the strongest being the age-glucose combination (78% risk, 85% confidence). The model demonstrates excellent calibration (0.92) with sensitivity of 89% and specificity of 85%.

Recommendation: Initiate cardiovascular risk assessment protocol and consider metabolic syndrome evaluation.`,
      
      custom: `Clinical AI Assessment Summary:

Risk Level: HIGH (87% confidence)
Primary Diagnosis: Cardiovascular Disease Risk

Top Risk Contributors:
• Age (65): 24.5%
• Glucose (180): 18.3%
• BMI (28.5): 15.7%
• BP (140/90): 14.2%

Active Fuzzy Rules: 3 of 4
Model Performance: AUC 0.91, Calibration 0.92

Clinical Action: Recommend comprehensive cardiovascular workup and metabolic panel.`,
    };

    const explanation: LLMExplanation = {
      id: `llm-explanation-${Date.now()}`,
      predictionId,
      provider,
      prompt,
      explanation: mockResponses[provider],
      timestamp: new Date().toISOString(),
    };

    return db.saveLLMExplanation(explanation);
  },

  buildLLMPrompt(prediction: ModelPrediction): string {
    const rulesText = prediction.fuzzyRules
      .filter((r) => r.fired)
      .map((r) => `- ${r.ruleText} (confidence: ${r.confidence})`)
      .join('\n');

    const contributionsText = prediction.featureContributions
      .map((f) => `- ${f.featureName}: ${f.contribution}% (value: ${f.value})`)
      .join('\n');

    return `Please provide a clinical interpretation of the following AI model prediction:

Prediction: ${prediction.prediction}
Confidence: ${(prediction.confidence * 100).toFixed(1)}%
Type: ${prediction.predictionType}

Fuzzy Rules Activated:
${rulesText}

Feature Contributions:
${contributionsText}

Model Performance Metrics:
- Calibration Score: ${prediction.calibrationScore}
- AUC: ${prediction.additionalMetrics?.auc}
- Sensitivity: ${prediction.additionalMetrics?.sensitivity}
- Specificity: ${prediction.additionalMetrics?.specificity}

Please provide a clear, clinical explanation that a healthcare provider can understand and act upon.`;
  },

  // Patient case management
  async createPatientCase(
    patientId: string,
    clinicianId: string,
    metadata?: { name?: string; age?: number; gender?: string }
  ): Promise<PatientCase> {
    await delay(500);
    
    const patientCase: PatientCase = {
      id: `case-${Date.now()}`,
      patientId,
      patientName: metadata?.name,
      patientAge: metadata?.age,
      patientGender: metadata?.gender,
      clinicianId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      patientData: [],
      predictions: [],
      status: 'active',
    };

    return db.savePatientCase(patientCase);
  },

  async getPatientCases(clinicianId: string): Promise<PatientCase[]> {
    await delay(600);
    return db.getPatientCasesByClinicianId(clinicianId);
  },

  async getPatientCase(caseId: string): Promise<PatientCase> {
    await delay(400);
    const patientCase = db.getPatientCase(caseId);
    if (!patientCase) {
      throw new Error('Patient case not found');
    }
    return patientCase;
  },

  async updatePatientCase(caseId: string, updates: Partial<PatientCase>): Promise<PatientCase> {
    await delay(500);
    const updated = db.updatePatientCase(caseId, updates);
    if (!updated) {
      throw new Error('Patient case not found');
    }
    return updated;
  },

  async addPatientDataToCase(caseId: string, patientDataId: string): Promise<PatientCase> {
    const patientCase = db.getPatientCase(caseId);
    const patientData = db.getPatientData(patientDataId);
    
    if (!patientCase || !patientData) {
      throw new Error('Case or data not found');
    }

    const updated = db.updatePatientCase(caseId, {
      patientData: [...patientCase.patientData, patientData],
    });

    if (!updated) {
      throw new Error('Failed to update case');
    }

    return updated;
  },

  async addPredictionToCase(caseId: string, predictionId: string): Promise<PatientCase> {
    const patientCase = db.getPatientCase(caseId);
    const prediction = db.getPrediction(predictionId);
    
    if (!patientCase || !prediction) {
      throw new Error('Case or prediction not found');
    }

    const updated = db.updatePatientCase(caseId, {
      predictions: [...patientCase.predictions, prediction],
    });

    if (!updated) {
      throw new Error('Failed to update case');
    }

    return updated;
  },

  // Feedback
  async submitFeedback(feedback: Omit<Feedback, 'id' | 'timestamp'>): Promise<Feedback> {
    await delay(500);
    
    const newFeedback: Feedback = {
      ...feedback,
      id: `feedback-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };

    return db.saveFeedback(newFeedback);
  },

  // DICOM metadata extraction (mock)
  async extractDicomMetadata(file: File): Promise<DicomMetadata> {
    await delay(300);
    
    // Mock DICOM metadata
    return {
      patientName: 'MOCK^PATIENT',
      patientID: `PAT-${Math.floor(Math.random() * 10000)}`,
      studyDate: new Date().toISOString().split('T')[0],
      modality: 'CT',
      studyDescription: 'Chest CT with contrast',
      seriesDescription: 'Axial images',
      instanceNumber: '1',
      rows: 512,
      columns: 512,
    };
  },
};

// API configuration (for easy replacement with real backend)
export const API_CONFIG = {
  BASE_URL: 'http://localhost:3000/api', // Replace with actual backend URL
  TIMEOUT: 30000,
  USE_MOCK: true, // Set to false when connecting to real backend
};

// API client wrapper (use this in components)
export const api = {
  auth: {
    login: (credentials: AuthCredentials) => mockApi.login(credentials),
    register: (data: AuthCredentials & { name: string }) => mockApi.register(data),
    logout: () => mockApi.logout(),
  },
  
  patientData: {
    upload: (data: Omit<PatientData, 'id' | 'uploadDate'>) => mockApi.uploadPatientData(data),
  },
  
  prediction: {
    run: (patientDataId: string) => mockApi.runPrediction(patientDataId),
    generateExplanation: (predictionId: string, provider: LLMProviderType) =>
      mockApi.generateLLMExplanation(predictionId, provider),
  },
  
  cases: {
    create: (patientId: string, clinicianId: string, metadata?: any) =>
      mockApi.createPatientCase(patientId, clinicianId, metadata),
    list: (clinicianId: string) => mockApi.getPatientCases(clinicianId),
    get: (caseId: string) => mockApi.getPatientCase(caseId),
    update: (caseId: string, updates: Partial<PatientCase>) =>
      mockApi.updatePatientCase(caseId, updates),
    addData: (caseId: string, patientDataId: string) =>
      mockApi.addPatientDataToCase(caseId, patientDataId),
    addPrediction: (caseId: string, predictionId: string) =>
      mockApi.addPredictionToCase(caseId, predictionId),
  },
  
  feedback: {
    submit: (feedback: Omit<Feedback, 'id' | 'timestamp'>) => mockApi.submitFeedback(feedback),
  },
  
  dicom: {
    extractMetadata: (file: File) => mockApi.extractDicomMetadata(file),
  },
};
