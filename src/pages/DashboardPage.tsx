import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilState, useRecoilValue } from 'recoil';
import {
  Plus,
  FileText,
  Clock,
  CheckCircle,
  Archive,
  LogOut,
  User,
  Upload,
} from 'lucide-react';
import { api } from '../api/mockApi';
import {
  currentUserState,
  patientCasesState,
  currentPatientCaseState,
  isAuthenticatedState,
} from '../state/atoms';
import type { PatientCase } from '../types';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const currentUser = useRecoilValue(currentUserState);
  const [isAuthenticated, setIsAuthenticated] = useRecoilState(isAuthenticatedState);
  const [patientCases, setPatientCases] = useRecoilState(patientCasesState);
  const [, setCurrentPatientCase] = useRecoilState(currentPatientCaseState);

  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCaseData, setNewCaseData] = useState({
    patientId: '',
    name: '',
    age: '',
    gender: 'male',
  });

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    loadPatientCases();
  }, [currentUser, navigate]);

  const loadPatientCases = async () => {
    try {
      setLoading(true);
      const cases = await api.cases.list(currentUser!.id);
      setPatientCases(cases);
    } catch (error) {
      console.error('Failed to load patient cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newCase = await api.cases.create(
        newCaseData.patientId,
        currentUser!.id,
        {
          name: newCaseData.name,
          age: parseInt(newCaseData.age),
          gender: newCaseData.gender,
        }
      );
      setPatientCases([newCase, ...patientCases]);
      setShowCreateModal(false);
      setNewCaseData({ patientId: '', name: '', age: '', gender: 'male' });
    } catch (error) {
      console.error('Failed to create case:', error);
    }
  };

  const handleCaseClick = (patientCase: PatientCase) => {
    setCurrentPatientCase(patientCase);
    navigate('/upload');
  };

  const handleLogout = async () => {
    await api.auth.logout();
    setIsAuthenticated(false);
    navigate('/login');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Clock className="w-5 h-5 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'archived':
        return <Archive className="w-5 h-5 text-gray-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'archived':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 rounded-lg p-2">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Clinical Dashboard
                </h1>
                <p className="text-sm text-gray-600">
                  Patient Case Management
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {currentUser?.name}
                </p>
                <p className="text-xs text-gray-500">{currentUser?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Cases</p>
                <p className="text-3xl font-bold text-gray-900">
                  {patientCases.length}
                </p>
              </div>
              <FileText className="w-10 h-10 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Cases</p>
                <p className="text-3xl font-bold text-gray-900">
                  {patientCases.filter((c) => c.status === 'active').length}
                </p>
              </div>
              <Clock className="w-10 h-10 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-gray-900">
                  {patientCases.filter((c) => c.status === 'completed').length}
                </p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Archived</p>
                <p className="text-3xl font-bold text-gray-900">
                  {patientCases.filter((c) => c.status === 'archived').length}
                </p>
              </div>
              <Archive className="w-10 h-10 text-gray-500" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Patient Cases</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            <span>New Patient Case</span>
          </button>
        </div>

        {/* Cases List */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : patientCases.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Patient Cases Yet
            </h3>
            <p className="text-gray-600 mb-6">
              Create your first patient case to get started with AI-powered diagnostics
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Create Patient Case</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {patientCases.map((patientCase) => (
              <div
                key={patientCase.id}
                onClick={() => handleCaseClick(patientCase)}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 rounded-lg p-2">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {patientCase.patientName || `Patient ${patientCase.patientId}`}
                      </h3>
                      <p className="text-sm text-gray-500">
                        ID: {patientCase.patientId}
                      </p>
                    </div>
                  </div>
                  {getStatusIcon(patientCase.status)}
                </div>

                <div className="space-y-2 mb-4">
                  {patientCase.patientAge && (
                    <p className="text-sm text-gray-600">
                      Age: {patientCase.patientAge}
                    </p>
                  )}
                  {patientCase.patientGender && (
                    <p className="text-sm text-gray-600">
                      Gender: {patientCase.patientGender}
                    </p>
                  )}
                  <p className="text-sm text-gray-600">
                    Data uploads: {patientCase.patientData.length}
                  </p>
                  <p className="text-sm text-gray-600">
                    Predictions: {patientCase.predictions.length}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      patientCase.status
                    )}`}
                  >
                    {patientCase.status}
                  </span>
                  <button className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm font-medium">
                    <Upload className="w-4 h-4" />
                    <span>Upload Data</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Case Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Create New Patient Case
            </h2>
            <form onSubmit={handleCreateCase} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Patient ID *
                </label>
                <input
                  type="text"
                  value={newCaseData.patientId}
                  onChange={(e) =>
                    setNewCaseData({ ...newCaseData, patientId: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="PAT-12345"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Patient Name
                </label>
                <input
                  type="text"
                  value={newCaseData.name}
                  onChange={(e) =>
                    setNewCaseData({ ...newCaseData, name: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age
                </label>
                <input
                  type="number"
                  value={newCaseData.age}
                  onChange={(e) =>
                    setNewCaseData({ ...newCaseData, age: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="45"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  value={newCaseData.gender}
                  onChange={(e) =>
                    setNewCaseData({ ...newCaseData, gender: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Create Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
