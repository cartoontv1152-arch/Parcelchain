import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Search, Package, Loader2, MapPin, Clock, CheckCircle, Copy, Share2, QrCode } from 'lucide-react';
import axios from 'axios';
import { getStatusLabel, getStatusColor } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function TrackParcel() {
  const [parcelId, setParcelId] = useState('');
  const [parcel, setParcel] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parcelId.trim()) return;

    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`/api/parcels/${parcelId.replace('PC-', '')}`);
      setParcel(response.data.parcel);
      setEvents(response.data.events || []);
    } catch (err: any) {
      const errorMsg = err.response?.status === 404 
        ? 'Parcel not found. Please check the Parcel ID.' 
        : 'Failed to fetch parcel. Please try again.';
      setError(errorMsg);
      toast.error(errorMsg);
      setParcel(null);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center gradient-text">Track Your Parcel</h1>

        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <QrCode className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                placeholder="Enter Parcel ID (e.g., PC-123456) or scan QR code"
                className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-700 text-lg"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !parcelId.trim()}
              className="px-8 py-4 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 flex items-center space-x-2"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
              <span>Track</span>
            </button>
          </div>
        </form>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {parcel && (
          <div className="space-y-6">
            {/* Parcel Info Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="p-4 bg-primary-100 dark:bg-primary-900 rounded-xl">
                    <Package className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Parcel #{parcel.parcelId}
                      </h2>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`PC-${parcel.parcelId}`);
                          toast.success('Parcel ID copied!');
                        }}
                        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                        title="Copy Parcel ID"
                      >
                        <Copy className="h-4 w-4 text-gray-500" />
                      </button>
                      <button
                        onClick={async () => {
                          const url = `${window.location.origin}/parcel/${parcel.parcelId}`;
                          if (navigator.share) {
                            try {
                              await navigator.share({ title: `Track Parcel PC-${parcel.parcelId}`, url });
                            } catch {}
                          } else {
                            navigator.clipboard.writeText(url);
                            toast.success('Link copied!');
                          }
                        }}
                        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                        title="Share Parcel"
                      >
                        <Share2 className="h-4 w-4 text-gray-500" />
                      </button>
                    </div>
                    <p className="text-gray-500 dark:text-gray-400">Created: {new Date(parcel.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(getStatusNumber(parcel.status))} text-white`}>
                  {parcel.status}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Sender</h3>
                  <p className="text-gray-900 dark:text-white font-medium">{parcel.sender}</p>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{parcel.senderAddress}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Receiver</h3>
                  <p className="text-gray-900 dark:text-white font-medium">{parcel.receiver}</p>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{parcel.receiverAddress}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Contents</h3>
                  <p className="text-gray-900 dark:text-white">{parcel.contents}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Value</h3>
                  <p className="text-gray-900 dark:text-white">${parcel.value}</p>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Tracking Timeline</h3>
              <div className="space-y-4">
                {events.length > 0 ? (
                  events.map((event, index) => (
                    <div key={index} className="flex items-start space-x-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-4 h-4 rounded-full ${index === events.length - 1 ? 'bg-primary-600' : 'bg-gray-300'}`} />
                        {index < events.length - 1 && <div className="w-0.5 h-12 bg-gray-300" />}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">{getStatusLabel(getStatusNumber(event.status))}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {new Date(event.timestamp).toLocaleString()}
                            </p>
                            {event.locationCode && (
                              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center space-x-1">
                                <MapPin className="h-3 w-3" />
                                <span>{event.locationCode}</span>
                              </p>
                            )}
                          </div>
                          {event.proofImageUrl && (
                            <a
                              href={event.proofImageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary-600 hover:underline text-sm"
                            >
                              View Proof
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">No tracking events yet.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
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

