import Link from 'next/link';
import { Package, MapPin, Calendar, ArrowRight, Copy, Share2 } from 'lucide-react';
import { getStatusLabel, getStatusColor, formatAddress } from '@/lib/utils';
import toast from 'react-hot-toast';

interface ParcelCardProps {
  parcel: {
    parcelId: number;
    receiver: string;
    receiverAddress: string;
    status: string;
    createdAt: Date;
    estimatedDelivery?: Date;
  };
}

export default function ParcelCard({ parcel }: ParcelCardProps) {
  const statusNumber = getStatusNumber(parcel.status);
  const parcelId = `PC-${parcel.parcelId}`;
  
  const copyParcelId = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(parcelId);
    toast.success('Parcel ID copied to clipboard!');
  };

  const shareParcel = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/parcel/${parcel.parcelId}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Track Parcel ${parcelId}`,
          text: `Track this parcel: ${parcelId}`,
          url: url,
        });
        toast.success('Parcel shared!');
      } catch (err) {
        // User cancelled or error
      }
    } else {
      navigator.clipboard.writeText(url);
      toast.success('Tracking link copied to clipboard!');
    }
  };
  
  return (
    <Link href={`/parcel/${parcel.parcelId}`}>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-200 dark:border-gray-700 hover:border-primary-500 group">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg group-hover:scale-110 transition-transform">
              <Package className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {parcelId}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {formatAddress(parcel.receiver)}
              </p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(statusNumber)} text-white`}>
            {parcel.status}
          </span>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="truncate">{parcel.receiverAddress}</span>
          </div>
          {parcel.estimatedDelivery && (
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
              <span>Est. Delivery: {new Date(parcel.estimatedDelivery).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center text-primary-600 dark:text-primary-400 text-sm font-medium">
            <span>View Details</span>
            <ArrowRight className="h-4 w-4 ml-2" />
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={copyParcelId}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Copy Parcel ID"
            >
              <Copy className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            </button>
            <button
              onClick={shareParcel}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Share Parcel"
            >
              <Share2 className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}

function getStatusNumber(status: string): number {
  const statusMap: { [key: string]: number } = {
    Created: 0,
    'Picked Up': 1,
    'In Transit': 2,
    'Arrived Hub': 3,
    'Left Hub': 4,
    'Out for Delivery': 5,
    Delivered: 6,
    'Failed Attempt': 7,
    Returned: 8,
  };
  return statusMap[status] || 0;
}

