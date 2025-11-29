# Medical AI Decision Support System

A comprehensive web application for clinicians to interact with AI-powered diagnostic predictions using Fuzzy Deep Learning models. Built with React, TypeScript, Recoil, and Tailwind CSS.

## Features

### 🔐 Authentication & Authorization
- Secure login/register system for clinicians
- Session management with JWT tokens
- Protected routes

### 📊 Patient Case Management
- Create and manage patient cases
- Track patient history
- View all cases in dashboard
- Case status tracking (active, completed, archived)

### 📤 Multi-Modal Data Upload
- **Medical Images**: Support for DICOM, CT, MRI, and WSI scans
- **DICOM Viewer**: Built-in viewer with metadata extraction
- **Tabular Data**: CSV upload for clinical patient data
- Consent management for model training
- Drag-and-drop file upload

### 🤖 AI Model Predictions
- Real-time fuzzy deep learning model inference
- High-confidence predictions with calibration scores
- Multiple prediction types: diagnosis, survival analysis, classification

### 🧠 Explainable AI
- **Fuzzy Rules**: Human-readable IF-THEN rules with confidence scores
- **Feature Contributions**: Visual bar charts showing feature importance
- **Rule Activation**: See which fuzzy rules were triggered
- Text-based explanations accessible for LLM processing

### 💬 LLM Integration
- Multiple LLM providers:
  - Anthropic Claude
  - OpenAI GPT
  - Custom LLM endpoints
- AI-generated clinical explanations
- Interactive chat for follow-up questions
- Natural language interpretation of complex AI outputs

### 📈 Visualization
- Interactive charts using Recharts
- Feature contribution bar charts
- Calibration curves
- Performance metrics (AUC, sensitivity, specificity)

### 💭 Feedback System
- Clinician feedback collection
- Rating system (1-5)
- Multiple feedback types: accuracy, explanation, usability
- Comments and suggestions

## Project Structure

```
medical-ai-app/
├── src/
│   ├── api/
│   │   └── mockApi.ts          # Mock REST API (replace with real backend)
│   ├── components/
│   │   └── (future components)
│   ├── pages/
│   │   ├── LoginPage.tsx       # Authentication page
│   │   ├── DashboardPage.tsx   # Patient case dashboard
│   │   ├── UploadPage.tsx      # Data upload interface
│   │   └── ResultsPage.tsx     # Prediction results & explanations
│   ├── state/
│   │   └── atoms.ts            # Recoil state management
│   ├── types/
│   │   └── index.ts            # TypeScript type definitions
│   ├── App.tsx                 # Main app component with routing
│   ├── main.tsx                # Entry point
│   └── index.css               # Global styles with Tailwind
├── public/
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## Installation

### Prerequisites
- Node.js 18+ and npm/yarn
- Modern web browser

### Steps

1. **Install dependencies:**
```bash
cd medical-ai-app
npm install
```

2. **Start development server:**
```bash
npm run dev
```

3. **Open in browser:**
The app will open automatically at `http://localhost:3000`

### Demo Credentials
```
Email: clinician@hospital.com
Password: demo123
```

## Connecting to Real Backend

The application currently uses a mock API that simulates backend responses. To connect to your real backend:

### 1. Update API Configuration

Edit `src/api/mockApi.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: 'https://your-backend-api.com/api',  // Change this
  TIMEOUT: 30000,
  USE_MOCK: false,  // Set to false
};
```

### 2. Replace Mock API Functions

The mock API is structured to match REST endpoints. Replace the mock functions with real API calls:

```typescript
// Example: Replace mock login
export const api = {
  auth: {
    login: async (credentials: AuthCredentials) => {
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      return response.json();
    },
    // ... other endpoints
  },
};
```

### 3. Backend API Endpoints Required

Your backend should implement these REST endpoints:

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

#### Patient Data
- `POST /api/patient-data` - Upload patient data (multipart/form-data)
- `GET /api/patient-data/:id` - Get patient data by ID

#### Predictions
- `POST /api/predictions/run` - Run model prediction
- `GET /api/predictions/:id` - Get prediction by ID
- `POST /api/predictions/:id/explain` - Generate LLM explanation

#### Patient Cases
- `POST /api/cases` - Create new patient case
- `GET /api/cases` - List patient cases (filtered by clinician)
- `GET /api/cases/:id` - Get specific case
- `PATCH /api/cases/:id` - Update patient case
- `POST /api/cases/:id/data` - Add patient data to case
- `POST /api/cases/:id/predictions` - Add prediction to case

#### Feedback
- `POST /api/feedback` - Submit clinician feedback

#### DICOM
- `POST /api/dicom/metadata` - Extract DICOM metadata

### 4. LLM Provider Integration

To integrate real LLM providers, update the API to call:

#### Anthropic Claude
```typescript
const response = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'x-api-key': YOUR_API_KEY,
    'anthropic-version': '2023-06-01',
    'content-type': 'application/json',
  },
  body: JSON.stringify({
    model: 'claude-3-sonnet-20240229',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  }),
});
```

#### OpenAI
```typescript
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${YOUR_API_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
  }),
});
```

## State Management

The app uses Recoil for state management. Key atoms:

- `currentUserState` - Authenticated user
- `currentPatientCaseState` - Active patient case
- `currentPredictionState` - Latest prediction
- `llmExplanationsState` - Generated LLM explanations
- `isPredictionLoadingState` - Loading states

## Key Technologies

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Recoil** - State management
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Vite** - Build tool
- **Lucide React** - Icons

## Development

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Architecture Notes

### Mock Database
The `MockDatabase` class simulates a persistent data store. In production, replace this with actual database calls through your backend API.

### File Uploads
Currently handles file uploads in-memory. For production:
1. Use FormData for multipart uploads
2. Implement chunked upload for large files
3. Add progress indicators
4. Store files in cloud storage (S3, Azure Blob, etc.)

### DICOM Processing
The mock DICOM viewer shows placeholder metadata. For production:
1. Use cornerstone.js or OHIF Viewer for real DICOM rendering
2. Implement WADO (Web Access to DICOM Objects)
3. Add MPR (Multi-Planar Reconstruction) capabilities

### Security Considerations
- Implement proper JWT validation
- Add CSRF protection
- Use HTTPS in production
- Implement rate limiting
- Add input sanitization
- Follow HIPAA compliance guidelines
- Encrypt sensitive data

## Future Enhancements

- [ ] Real-time collaboration features
- [ ] Advanced DICOM viewer with measurement tools
- [ ] Export reports to PDF
- [ ] Email notifications
- [ ] Audit logging
- [ ] Role-based access control (multiple clinician types)
- [ ] Integration with EHR systems
- [ ] Mobile responsiveness improvements
- [ ] Offline mode support
- [ ] Automated testing suite

## Support

For issues or questions, please contact the development team or create an issue in the project repository.

## License

Proprietary - All rights reserved
