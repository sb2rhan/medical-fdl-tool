import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilState, useRecoilValue } from 'recoil';
import {
  ArrowLeft,
  Brain,
  MessageSquare,
  Send,
  ThumbsUp,
  ThumbsDown,
  Download,
  RefreshCw,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { api } from '../api/mockApi';
import {
  currentPredictionState,
  currentUserState,
  selectedLLMProviderState,
  isLLMLoadingState,
  llmExplanationsState,
} from '../state/atoms';
import type { LLMProviderType, ChatMessage } from '../types';

const ResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const currentPrediction = useRecoilValue(currentPredictionState);
  const currentUser = useRecoilValue(currentUserState);
  const [selectedLLMProvider, setSelectedLLMProvider] = useRecoilState(selectedLLMProviderState);
  const [isLLMLoading, setIsLLMLoading] = useRecoilState(isLLMLoadingState);
  const [llmExplanations, setLLMExplanations] = useRecoilState(llmExplanationsState);

  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [currentExplanation, setCurrentExplanation] = useState<string>('');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedback, setFeedback] = useState({ rating: 5, comments: '', type: 'accuracy' as const });

  useEffect(() => {
    if (!currentPrediction) {
      navigate('/upload');
    }
  }, [currentPrediction, navigate]);

  const handleGenerateLLMExplanation = async () => {
    if (!currentPrediction) return;

    try {
      setIsLLMLoading(true);
      const explanation = await api.prediction.generateExplanation(
        currentPrediction.id,
        selectedLLMProvider
      );
      setLLMExplanations([...llmExplanations, explanation]);
      setCurrentExplanation(explanation.explanation);
    } catch (error) {
      console.error('Failed to generate LLM explanation:', error);
    } finally {
      setIsLLMLoading(false);
    }
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: chatInput,
      timestamp: new Date().toISOString(),
    };

    setChatMessages([...chatMessages, userMessage]);
    setChatInput('');

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: `Based on the fuzzy rules and feature analysis, ${chatInput.toLowerCase().includes('risk') 
          ? 'the high risk assessment is primarily driven by the patient\'s age and glucose levels. These factors trigger multiple high-confidence fuzzy rules.'
          : 'I can help clarify the model\'s reasoning. The fuzzy logic system considers multiple interacting factors to arrive at this prediction.'}`,
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, aiMessage]);
    }, 1000);
  };

  const handleSubmitFeedback = async () => {
    if (!currentPrediction || !currentUser) return;

    try {
      await api.feedback.submit({
        predictionId: currentPrediction.id,
        clinicianId: currentUser.id,
        rating: feedback.rating,
        comments: feedback.comments,
        feedbackType: feedback.type,
      });
      setShowFeedbackModal(false);
      setFeedback({ rating: 5, comments: '', type: 'accuracy' });
    } catch (error) {
      console.error('Failed to submit feedback:', error);
    }
  };

  if (!currentPrediction) {
    return null;
  }

  // Prepare data for charts
  const chartData = currentPrediction.featureContributions.map((fc) => ({
    name: fc.featureName,
    contribution: fc.contribution,
  }));

  const firedRules = currentPrediction.fuzzyRules.filter((r) => r.fired);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  AI Diagnostic Results
                </h1>
                <p className="text-sm text-gray-600">
                  Generated: {new Date(currentPrediction.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowFeedbackModal(true)}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <ThumbsUp className="w-4 h-4" />
              <span>Provide Feedback</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Prediction Summary */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-8 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">{currentPrediction.prediction}</h2>
              <p className="text-blue-100">
                Confidence: {(currentPrediction.confidence * 100).toFixed(1)}% | 
                Calibration Score: {(currentPrediction.calibrationScore! * 100).toFixed(1)}%
              </p>
              <div className="mt-4 flex space-x-4 text-sm">
                <div>
                  <span className="text-blue-100">Sensitivity:</span>{' '}
                  <span className="font-semibold">
                    {(currentPrediction.additionalMetrics?.sensitivity! * 100).toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span className="text-blue-100">Specificity:</span>{' '}
                  <span className="font-semibold">
                    {(currentPrediction.additionalMetrics?.specificity! * 100).toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span className="text-blue-100">AUC:</span>{' '}
                  <span className="font-semibold">
                    {currentPrediction.additionalMetrics?.auc?.toFixed(3)}
                  </span>
                </div>
              </div>
            </div>
            <Brain className="w-24 h-24 opacity-20" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Fuzzy Rules */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Fuzzy Rules ({firedRules.length} Active)
            </h3>
            <div className="space-y-3">
              {currentPrediction.fuzzyRules.map((rule) => (
                <div
                  key={rule.id}
                  className={`p-4 rounded-lg border-2 ${
                    rule.fired
                      ? 'bg-green-50 border-green-200'
                      : 'bg-gray-50 border-gray-200 opacity-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-sm font-mono text-gray-900 flex-1">
                      {rule.ruleText}
                    </p>
                    {rule.fired && (
                      <span className="ml-2 px-2 py-1 bg-green-200 text-green-800 text-xs font-medium rounded">
                        FIRED
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">
                      Confidence: {(rule.confidence * 100).toFixed(1)}%
                    </span>
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          rule.fired ? 'bg-green-500' : 'bg-gray-400'
                        }`}
                        style={{ width: `${rule.confidence * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Feature Contributions Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Feature Contributions
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" unit="%" />
                <YAxis dataKey="name" type="category" width={120} />
                <Tooltip />
                <Bar dataKey="contribution" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>

            {/* Feature Details */}
            <div className="mt-6 space-y-2">
              {currentPrediction.featureContributions.map((fc) => (
                <div key={fc.featureName} className="flex justify-between text-sm">
                  <span className="text-gray-700">{fc.featureName}:</span>
                  <span className="font-medium text-gray-900">
                    {fc.value} ({fc.contribution.toFixed(1)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* LLM Explanation Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              AI-Generated Clinical Explanation
            </h3>
            <div className="flex items-center space-x-3">
              <select
                value={selectedLLMProvider}
                onChange={(e) => setSelectedLLMProvider(e.target.value as LLMProviderType)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="anthropic">Anthropic Claude</option>
                <option value="openai">OpenAI GPT</option>
                <option value="custom">Custom LLM</option>
              </select>
              <button
                onClick={handleGenerateLLMExplanation}
                disabled={isLLMLoading}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:bg-blue-400"
              >
                {isLLMLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4" />
                    <span>Generate Explanation</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {currentExplanation ? (
            <div className="prose max-w-none">
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <div className="whitespace-pre-wrap text-gray-800">
                  {currentExplanation}
                </div>
              </div>
              <div className="mt-4 flex space-x-3">
                <button
                  onClick={() => setShowChat(true)}
                  className="flex items-center space-x-2 px-4 py-2 border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Ask Follow-up Questions</span>
                </button>
                <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  <Download className="w-4 h-4" />
                  <span>Export Report</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Brain className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p>Click "Generate Explanation" to get an AI-powered clinical interpretation</p>
            </div>
          )}
        </div>
      </main>

      {/* Chat Modal */}
      {showChat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl h-[600px] flex flex-col">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-900">
                  Clinical AI Assistant
                </h3>
                <button
                  onClick={() => setShowChat(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-lg ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <p className="text-xs mt-1 opacity-70">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleChatSubmit} className="p-6 border-t border-gray-200">
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about the diagnosis, risks, or recommendations..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:bg-blue-400"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Provide Feedback
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating (1-5)
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={feedback.rating}
                  onChange={(e) =>
                    setFeedback({ ...feedback, rating: parseInt(e.target.value) })
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Poor</span>
                  <span className="font-semibold text-blue-600">{feedback.rating}</span>
                  <span>Excellent</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Feedback Type
                </label>
                <select
                  value={feedback.type}
                  onChange={(e) =>
                    setFeedback({ ...feedback, type: e.target.value as any })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="accuracy">Prediction Accuracy</option>
                  <option value="explanation">Explanation Quality</option>
                  <option value="usability">System Usability</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comments
                </label>
                <textarea
                  value={feedback.comments}
                  onChange={(e) =>
                    setFeedback({ ...feedback, comments: e.target.value })
                  }
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Share your thoughts..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowFeedbackModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitFeedback}
                  className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Submit Feedback
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsPage;
