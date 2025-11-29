import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilState, useRecoilValue } from 'recoil';
import {
  Upload,
  FileImage,
  FileSpreadsheet,
  Check,
  X,
  Eye,
  ArrowLeft,
  Loader,
} from 'lucide-react';
import { api } from '../api/mockApi';
import {
  currentUserState,
  currentPatientDataState,
  currentPatientCaseState,
  isPredictionLoadingState,
  currentPredictionState,
} from '../state/atoms';
import type { ImageFile, TabularData } from '../types';

const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const currentUser = useRecoilValue(currentUserState);
  const [currentPatientCase, setCurrentPatientCase] = useRecoilState(currentPatientCaseState);
  const [, setCurrentPatientData] = useRecoilState(currentPatientDataState);
  const [isPredictionLoading, setIsPredictionLoading] = useRecoilState(isPredictionLoadingState);
  const [, setCurrentPrediction] = useRecoilState(currentPredictionState);

  const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);
  const [tabularData, setTabularData] = useState<TabularData | null>(null);
  const [consentForTraining, setConsentForTraining] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [dicomMetadata, setDicomMetadata] = useState<any>(null);
  const [uploadError, setUploadError] = useState('');

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadError('');

    const newImageFiles: ImageFile[] = await Promise.all(
      files.map(async (file) => {
        // Extract DICOM metadata if it's a DICOM file
        let metadata = null;
        if (file.name.endsWith('.dcm') || file.type === 'application/dicom') {
          try {
            metadata = await api.dicom.extractMetadata(file);
          } catch (error) {
            console.error('Failed to extract DICOM metadata:', error);
          }
        }

        return {
          id: `img-${Date.now()}-${Math.random()}`,
          file,
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          uploadDate: new Date().toISOString(),
          previewUrl: URL.createObjectURL(file),
        };
      })
    );

    setImageFiles([...imageFiles, ...newImageFiles]);
  }, [imageFiles]);

  const handleTabularUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setTabularData({
      id: `tab-${Date.now()}`,
      file,
      fileName: file.name,
      uploadDate: new Date().toISOString(),
    });
  };

  const removeImage = (id: string) => {
    setImageFiles(imageFiles.filter((img) => img.id !== id));
  };

  const removeTabularData = () => {
    setTabularData(null);
  };

  const handleViewImage = async (index: number) => {
    setSelectedImageIndex(index);
    const image = imageFiles[index];
    
    // Extract DICOM metadata if available
    if (image.fileName.endsWith('.dcm') || image.fileType === 'application/dicom') {
      try {
        const metadata = await api.dicom.extractMetadata(image.file);
        setDicomMetadata(metadata);
      } catch (error) {
        console.error('Failed to extract DICOM metadata:', error);
      }
    }
  };

  const handleRunPrediction = async () => {
    if (imageFiles.length === 0 && !tabularData) {
      setUploadError('Please upload at least one image or tabular data file');
      return;
    }

    if (!currentPatientCase) {
      setUploadError('No patient case selected');
      return;
    }

    try {
      setIsPredictionLoading(true);
      setUploadError('');

      // Upload patient data
      const patientData = await api.patientData.upload({
        patientId: currentPatientCase.patientId,
        images: imageFiles,
        tabularData,
        consentForTraining,
        clinicianId: currentUser!.id,
      });

      setCurrentPatientData(patientData);

      // Add patient data to case
      await api.cases.addData(currentPatientCase.id, patientData.id);

      // Run prediction
      const prediction = await api.prediction.run(patientData.id);
      setCurrentPrediction(prediction);

      // Add prediction to case
      await api.cases.addPrediction(currentPatientCase.id, prediction.id);

      // Update local case state
      const updatedCase = await api.cases.get(currentPatientCase.id);
      setCurrentPatientCase(updatedCase);

      // Navigate to results
      navigate('/results');
    } catch (error: any) {
      setUploadError(error.message || 'Failed to process data');
    } finally {
      setIsPredictionLoading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Upload Medical Data</h1>
              {currentPatientCase && (
                <p className="text-sm text-gray-600">
                  Patient: {currentPatientCase.patientName || currentPatientCase.patientId}
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Upload Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FileImage className="w-5 h-5 mr-2 text-blue-600" />
              Medical Images
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Upload DICOM, CT, MRI, or WSI scans
            </p>

            <label className="block">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-700">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  DICOM, JPEG, PNG up to 50MB each
                </p>
              </div>
              <input
                type="file"
                multiple
                accept=".dcm,.jpg,.jpeg,.png,.tiff"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            {/* Uploaded Images List */}
            {imageFiles.length > 0 && (
              <div className="mt-6 space-y-3">
                <h3 className="text-sm font-medium text-gray-700">
                  Uploaded Files ({imageFiles.length})
                </h3>
                {imageFiles.map((img, index) => (
                  <div
                    key={img.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3 flex-1">
                      <FileImage className="w-5 h-5 text-blue-600" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {img.fileName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatFileSize(img.fileSize)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewImage(index)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removeImage(img.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tabular Data Upload Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FileSpreadsheet className="w-5 h-5 mr-2 text-green-600" />
              Clinical Data
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Upload patient clinical data (CSV format)
            </p>

            <label className="block">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-500 transition-colors cursor-pointer">
                <FileSpreadsheet className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-700">
                  Click to upload CSV file
                </p>
                <p className="text-xs text-gray-500 mt-1">CSV up to 10MB</p>
              </div>
              <input
                type="file"
                accept=".csv,.xlsx"
                onChange={handleTabularUpload}
                className="hidden"
              />
            </label>

            {/* Uploaded Tabular Data */}
            {tabularData && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  Uploaded File
                </h3>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3 flex-1">
                    <FileSpreadsheet className="w-5 h-5 text-green-600" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {tabularData.fileName}
                      </p>
                      <p className="text-xs text-gray-500">
                        Uploaded {new Date(tabularData.uploadDate).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={removeTabularData}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Remove"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Consent Section */}
        <div className="mt-8 bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="consent"
              checked={consentForTraining}
              onChange={(e) => setConsentForTraining(e.target.checked)}
              className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="consent" className="flex-1 cursor-pointer">
              <p className="text-sm font-medium text-gray-900">
                Consent for Model Training
              </p>
              <p className="text-sm text-gray-600 mt-1">
                I consent to this data being used for improving the AI model. All data
                will be anonymized and protected according to GDPR regulations.
              </p>
            </label>
          </div>
        </div>

        {/* Error Message */}
        {uploadError && (
          <div className="mt-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {uploadError}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex justify-end space-x-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleRunPrediction}
            disabled={isPredictionLoading || (imageFiles.length === 0 && !tabularData)}
            className="flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
          >
            {isPredictionLoading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Running AI Analysis...</span>
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                <span>Run Prediction</span>
              </>
            )}
          </button>
        </div>
      </main>

      {/* Image Preview Modal */}
      {selectedImageIndex !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-900">
                {imageFiles[selectedImageIndex].fileName}
              </h3>
              <button
                onClick={() => {
                  setSelectedImageIndex(null);
                  setDicomMetadata(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Image Preview */}
            <div className="mb-4">
              <img
                src={imageFiles[selectedImageIndex].previewUrl}
                alt={imageFiles[selectedImageIndex].fileName}
                className="w-full rounded-lg"
              />
            </div>

            {/* DICOM Metadata */}
            {dicomMetadata && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">DICOM Metadata</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {Object.entries(dicomMetadata).map(([key, value]) => (
                    <div key={key}>
                      <span className="text-gray-600">{key}:</span>
                      <span className="ml-2 text-gray-900 font-medium">
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
