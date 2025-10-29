import { useState } from 'react';
import { X, Upload, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface CreateLaunchKitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateLaunchKitModal({ isOpen, onClose, onSuccess }: CreateLaunchKitModalProps) {
  const [productName, setProductName] = useState('');
  const [frontImage, setFrontImage] = useState<File | null>(null);
  const [backImage, setBackImage] = useState<File | null>(null);
  const [sideImage, setSideImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!frontImage) {
      setError('Front view image is required');
      return;
    }

    setIsLoading(true);

    try {
      const timestamp = Date.now();
      const frontFileName = `${timestamp}_${frontImage.name}`;
      const { data: frontData, error: frontError } = await supabase.storage
        .from('shopify_front_images')
        .upload(frontFileName, frontImage);

      if (frontError) throw new Error(`Failed to upload front image: ${frontError.message}`);

      const { data: { publicUrl: frontUrl } } = supabase.storage
        .from('shopify_front_images')
        .getPublicUrl(frontData.path);

      let backUrl = null;
      if (backImage) {
        const backFileName = `${timestamp}_${backImage.name}`;
        const { data: backData, error: backError } = await supabase.storage
          .from('shopify_back_images')
          .upload(backFileName, backImage);

        if (backError) throw new Error(`Failed to upload back image: ${backError.message}`);

        const { data: { publicUrl } } = supabase.storage
          .from('shopify_back_images')
          .getPublicUrl(backData.path);
        backUrl = publicUrl;
      }

      let sideUrl = null;
      if (sideImage) {
        const sideFileName = `${timestamp}_${sideImage.name}`;
        const { data: sideData, error: sideError } = await supabase.storage
          .from('shopify_side_images')
          .upload(sideFileName, sideImage);

        if (sideError) throw new Error(`Failed to upload side image: ${sideError.message}`);

        const { data: { publicUrl } } = supabase.storage
          .from('shopify_side_images')
          .getPublicUrl(sideData.path);
        sideUrl = publicUrl;
      }

      const { data: requestData, error: insertError } = await supabase
        .from('shopify_requests')
        .insert({
          product_name: productName,
          user_email: null,
          image_front_url: frontUrl,
          image_back_url: backUrl,
          image_side_url: sideUrl,
          status: 'pending'
        })
        .select('process_id')
        .single();

      if (insertError) throw new Error(`Failed to create request: ${insertError.message}`);

      const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL;
      if (webhookUrl) {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ process_id: requestData.process_id }),
        });
      }

      setProductName('');
      setFrontImage(null);
      setBackImage(null);
      setSideImage(null);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setProductName('');
      setFrontImage(null);
      setBackImage(null);
      setSideImage(null);
      setError(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-xl font-semibold text-white">Create New Launch Kit</h2>
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="text-gray-400 hover:text-white transition-colors disabled:opacity-50"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="productName" className="block text-sm font-medium text-gray-300 mb-2">
              Product Name
            </label>
            <input
              type="text"
              id="productName"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              required
              disabled={isLoading}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
              placeholder="Enter product name"
            />
          </div>

          <div>
            <label htmlFor="frontImage" className="block text-sm font-medium text-gray-300 mb-2">
              Front View Image <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type="file"
                id="frontImage"
                accept="image/*"
                onChange={(e) => setFrontImage(e.target.files?.[0] || null)}
                required
                disabled={isLoading}
                className="hidden"
              />
              <label
                htmlFor="frontImage"
                className="flex items-center justify-center w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-400 cursor-pointer hover:bg-gray-750 transition-colors"
              >
                <Upload size={20} className="mr-2" />
                {frontImage ? frontImage.name : 'Choose file'}
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="backImage" className="block text-sm font-medium text-gray-300 mb-2">
              Back View Image <span className="text-gray-500">(optional)</span>
            </label>
            <div className="relative">
              <input
                type="file"
                id="backImage"
                accept="image/*"
                onChange={(e) => setBackImage(e.target.files?.[0] || null)}
                disabled={isLoading}
                className="hidden"
              />
              <label
                htmlFor="backImage"
                className="flex items-center justify-center w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-400 cursor-pointer hover:bg-gray-750 transition-colors"
              >
                <Upload size={20} className="mr-2" />
                {backImage ? backImage.name : 'Choose file'}
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="sideImage" className="block text-sm font-medium text-gray-300 mb-2">
              Top/Side View Image <span className="text-gray-500">(optional)</span>
            </label>
            <div className="relative">
              <input
                type="file"
                id="sideImage"
                accept="image/*"
                onChange={(e) => setSideImage(e.target.files?.[0] || null)}
                disabled={isLoading}
                className="hidden"
              />
              <label
                htmlFor="sideImage"
                className="flex items-center justify-center w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-400 cursor-pointer hover:bg-gray-750 transition-colors"
              >
                <Upload size={20} className="mr-2" />
                {sideImage ? sideImage.name : 'Choose file'}
              </label>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-500 bg-opacity-10 border border-red-500 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Launch Kit'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
