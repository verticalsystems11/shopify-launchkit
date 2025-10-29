import { useEffect, useState } from 'react';
import { Loader2, Eye, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type ShopifyRequest = Database['public']['Tables']['shopify_requests']['Row'];

interface RequestsTableProps {
  onViewKit: (outputData: unknown) => void;
}

export function RequestsTable({ onViewKit }: RequestsTableProps) {
  const [requests, setRequests] = useState<ShopifyRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRequests();

    const channel = supabase
      .channel('shopify_requests_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shopify_requests'
        },
        () => {
          (async () => {
            await fetchRequests();
          })();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('shopify_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusDisplay = (request: ShopifyRequest) => {
    switch (request.status) {
      case 'pending':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-700 text-gray-300">
            Pending
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-500 bg-opacity-20 text-blue-400">
            <Loader2 size={16} className="mr-2 animate-spin" />
            Processing
          </span>
        );
      case 'completed':
        return (
          <button
            onClick={() => onViewKit(request.output_data)}
            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-500 bg-opacity-20 text-green-400 hover:bg-opacity-30 transition-colors"
          >
            <Eye size={16} className="mr-2" />
            View Kit
          </button>
        );
      case 'error':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-500 bg-opacity-20 text-red-400">
            <AlertCircle size={16} className="mr-2" />
            Error
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-700 text-gray-300">
            {request.status}
          </span>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 size={32} className="animate-spin text-purple-500" />
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">No launch kits yet. Create your first one above!</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-800">
            <th className="text-left py-4 px-4 text-sm font-semibold text-gray-300">Product Name</th>
            <th className="text-left py-4 px-4 text-sm font-semibold text-gray-300">Date Created</th>
            <th className="text-left py-4 px-4 text-sm font-semibold text-gray-300">Status</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request.id} className="border-b border-gray-800 hover:bg-gray-800 hover:bg-opacity-50 transition-colors">
              <td className="py-4 px-4 text-white">{request.product_name}</td>
              <td className="py-4 px-4 text-gray-400">{formatDate(request.created_at)}</td>
              <td className="py-4 px-4">{getStatusDisplay(request)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
