import { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { CreateLaunchKitModal } from './components/CreateLaunchKitModal';
import { RequestsTable } from './components/RequestsTable';
import { OutputModal } from './components/OutputModal';

function App() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isOutputModalOpen, setIsOutputModalOpen] = useState(false);
  const [selectedOutputData, setSelectedOutputData] = useState<unknown>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const handleCreateSuccess = () => {
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 5000);
  };

  const handleViewKit = (outputData: unknown) => {
    setSelectedOutputData(outputData);
    setIsOutputModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="text-purple-500 mr-3" size={40} />
            <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 text-transparent bg-clip-text">
              Shopify LaunchPad
            </h1>
          </div>
          <p className="text-gray-400 text-lg">
            Create professional product launch kits in minutes
          </p>
        </div>

        {showSuccessMessage && (
          <div className="mb-8 p-4 bg-green-500 bg-opacity-10 border border-green-500 rounded-lg text-green-400 text-center animate-fade-in">
            Your request is in the queue! The results will appear in the table below shortly.
          </div>
        )}

        <div className="mb-8 flex justify-center">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-lg shadow-lg hover:from-purple-700 hover:to-blue-700 transform hover:scale-105 transition-all duration-200"
          >
            <Plus size={24} className="mr-2" />
            Create New Launch Kit
          </button>
        </div>

        <div className="bg-gray-900 rounded-lg shadow-2xl border border-gray-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800">
            <h2 className="text-xl font-semibold text-white">Launch Kit History</h2>
          </div>
          <div className="p-6">
            <RequestsTable onViewKit={handleViewKit} />
          </div>
        </div>
      </div>

      <CreateLaunchKitModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />

      <OutputModal
        isOpen={isOutputModalOpen}
        onClose={() => setIsOutputModalOpen(false)}
        outputData={selectedOutputData}
      />
    </div>
  );
}

export default App;
