import { X, Copy, ExternalLink, Check } from 'lucide-react';
import { useState } from 'react';

interface OutputModalProps {
  isOpen: boolean;
  onClose: () => void;
  outputData: unknown;
}

interface ShopifyCopy {
  product_title: string;
  product_description: string;
  seo_tags: string[];
}

interface OutputData {
  shopify_copy: string;
  video_url: string;
}

export function OutputModal({ isOpen, onClose, outputData }: OutputModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const renderContent = () => {
    if (!outputData) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-400">No output data available</p>
        </div>
      );
    }

    try {
      console.log('Raw outputData:', outputData);
      console.log('Type of outputData:', typeof outputData);

      let data: OutputData;

      if (typeof outputData === 'string') {
        data = JSON.parse(outputData);
      } else {
        data = outputData as OutputData;
      }

      console.log('Parsed data:', data);
      console.log('shopify_copy type:', typeof data.shopify_copy);

      if (!data.shopify_copy || !data.video_url) {
        console.error('Missing fields. shopify_copy:', !!data.shopify_copy, 'video_url:', !!data.video_url);
        return (
          <div className="text-center py-8">
            <p className="text-gray-400">Invalid output data format</p>
            <p className="text-xs text-gray-500 mt-2">Missing required fields</p>
          </div>
        );
      }

      const shopifyCopy: ShopifyCopy = JSON.parse(data.shopify_copy);
      console.log('Parsed shopifyCopy:', shopifyCopy);

      return (
        <div className="space-y-6">
          {/* Video Section */}
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Generated Video</h3>
              <a
                href={data.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
              >
                <ExternalLink size={16} />
                Open Video
              </a>
            </div>
            <div className="relative bg-black rounded-lg overflow-hidden" style={{ paddingBottom: '56.25%' }}>
              <video
                src={data.video_url}
                controls
                className="absolute top-0 left-0 w-full h-full"
                preload="metadata"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>

          {/* Product Title Section */}
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-white">Product Title</h3>
              <button
                onClick={() => copyToClipboard(shopifyCopy.product_title, 'title')}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 text-gray-300 text-sm rounded-lg hover:bg-gray-600 transition-colors"
              >
                {copiedField === 'title' ? (
                  <>
                    <Check size={16} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy
                  </>
                )}
              </button>
            </div>
            <p className="text-gray-100 leading-relaxed">{shopifyCopy.product_title}</p>
          </div>

          {/* Product Description Section */}
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-white">Product Description</h3>
              <button
                onClick={() => copyToClipboard(shopifyCopy.product_description, 'description')}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 text-gray-300 text-sm rounded-lg hover:bg-gray-600 transition-colors"
              >
                {copiedField === 'description' ? (
                  <>
                    <Check size={16} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy
                  </>
                )}
              </button>
            </div>
            <p className="text-gray-100 leading-relaxed whitespace-pre-wrap">{shopifyCopy.product_description}</p>
          </div>

          {/* SEO Tags Section */}
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-white">SEO Tags</h3>
              <button
                onClick={() => copyToClipboard(shopifyCopy.seo_tags.join(', '), 'tags')}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 text-gray-300 text-sm rounded-lg hover:bg-gray-600 transition-colors"
              >
                {copiedField === 'tags' ? (
                  <>
                    <Check size={16} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy
                  </>
                )}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {shopifyCopy.seo_tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-700 text-gray-300 text-sm rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      );
    } catch (error) {
      console.error('Error parsing output data:', error);
      return (
        <div className="text-center py-8">
          <p className="text-red-400">Error parsing output data</p>
        </div>
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-800 sticky top-0 bg-gray-900 z-10">
          <h2 className="text-xl font-semibold text-white">Launch Kit Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {renderContent()}
        </div>

        <div className="p-6 border-t border-gray-800 sticky bottom-0 bg-gray-900">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
