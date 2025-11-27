import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Package, MapPin, Clock, Calendar, CheckCircle, TrendingUp, Copy, Share2 } from 'lucide-react';
import axios from 'axios';
import { getStatusLabel, getStatusColor } from '@/lib/utils';
import { predictDelivery } from '@/lib/ai-prediction';
import toast from 'react-hot-toast';

export default function ParcelDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [parcel, setParcel] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchParcelData();
    }
  }, [id]);

  const fetchParcelData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/parcels/${id}`);
      setParcel(response.data.parcel);
      setEvents(response.data.events || []);

      // Get AI prediction
      try {
        const predResponse = await axios.post('/api/analytics/predict', {
          parcelId: id,
          route: 'intercity',
        });
        setPrediction(predResponse.data.prediction);
      } catch (error) {
        console.error('Error fetching prediction:', error);
      }
    } catch (error) {
      console.error('Error fetching parcel:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading parcel details...</p>
        </div>
      </div>
    );
  }

  if (!parcel) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Parcel Not Found</h1>
          <p className="text-gray-600">The parcel you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const statusNumber = getStatusNumber(parcel.status);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-primary-100 dark:bg-primary-900 rounded-xl">
                <Package className="h-10 w-10 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Parcel #{parcel.parcelId}
                  </h1>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`PC-${parcel.parcelId}`);
                      toast.success('Parcel ID copied!');
                    }}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    title="Copy Parcel ID"
                  >
                    <Copy className="h-4 w-4 text-gray-500" />
                  </button>
                  <button
                    onClick={async () => {
                      const url = window.location.href;
                      if (navigator.share) {
                        try {
                          await navigator.share({ title: `Track Parcel PC-${parcel.parcelId}`, url });
                        } catch {}
                      } else {
                        navigator.clipboard.writeText(url);
                        toast.success('Link copied!');
                      }
                    }}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    title="Share Parcel"
                  >
                    <Share2 className="h-4 w-4 text-gray-500" />
                  </button>
                </div>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                  Created: {new Date(parcel.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(statusNumber)} text-white`}>
              {parcel.status}
            </span>
          </div>

          {/* AI Prediction */}
          {prediction && (
            <div className="bg-gradient-to-r from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20 rounded-xl p-6 mb-6">
              <div className="flex items-center space-x-2 mb-4">
                <TrendingUp className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                <h3 className="font-semibold text-gray-900 dark:text-white">AI Delivery Prediction</h3>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Estimated Delivery</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {new Date(prediction.estimatedDelivery).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Confidence</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {(prediction.confidence * 100).toFixed(0)}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Risk Level</p>
                  <p className={`text-lg font-bold ${
                    prediction.riskLevel === 'high' ? 'text-red-600' :
                    prediction.riskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {prediction.riskLevel.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Parcel Details */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>Sender</span>
              </h3>
              <p className="font-semibold text-gray-900 dark:text-white">{parcel.sender}</p>
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{parcel.senderAddress}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>Receiver</span>
              </h3>
              <p className="font-semibold text-gray-900 dark:text-white">{parcel.receiver}</p>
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
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Tracking Timeline</h2>
          <div className="space-y-6">
            {events.length > 0 ? (
              events.map((event, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-4 h-4 rounded-full ${index === events.length - 1 ? 'bg-primary-600' : 'bg-gray-300'}`} />
                    {index < events.length - 1 && <div className="w-0.5 h-16 bg-gray-300" />}
                  </div>
                  <div className="flex-1 pb-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {getStatusLabel(getStatusNumber(event.status))}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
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
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">No tracking events yet.</p>
            )}
          </div>
        </div>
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

