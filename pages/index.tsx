import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Package, Shield, Zap, Globe, ArrowRight, TrendingUp } from 'lucide-react';
import ParcelCard from '@/components/ParcelCard';
import axios from 'axios';

export default function Home() {
  const { address, isConnected } = useAccount();
  const [recentParcels, setRecentParcels] = useState<any[]>([]);

  useEffect(() => {
    if (isConnected && address) {
      fetchUserParcels();
    }
  }, [isConnected, address]);

  const fetchUserParcels = async () => {
    try {
      const response = await axios.get(`/api/parcels/user/${address}`);
      const parcelData = response.data.parcels || [];
      setRecentParcels(parcelData.slice(0, 3)); // Show only 3 most recent
    } catch (error) {
      // Silently fail - not critical for home page
      console.error('Error fetching parcels:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">Track Your Parcels</span>
              <br />
              <span className="text-gray-900 dark:text-white">On the Blockchain</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-8">
              Immutable, transparent, and secure parcel tracking powered by Polygon blockchain.
              Every step of your shipment is recorded on-chain.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/track"
                className="px-8 py-4 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center space-x-2"
              >
                <span>Track Parcel</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              {isConnected ? (
                <Link
                  href="/create"
                  className="px-8 py-4 bg-white dark:bg-gray-800 text-primary-600 border-2 border-primary-600 rounded-lg font-semibold hover:bg-primary-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Create Parcel
                </Link>
              ) : (
                <div className="px-8 py-4 bg-gray-200 dark:bg-gray-700 text-gray-500 rounded-lg font-semibold cursor-not-allowed">
                  Connect Wallet to Create
                </div>
              )}
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-8 w-8 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Immutable Records</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Every parcel event is recorded on Polygon blockchain, ensuring tamper-proof tracking history.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mb-4">
                <Zap className="h-8 w-8 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">AI Predictions</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Get accurate delivery estimates powered by AI analysis of historical shipping data.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mb-4">
                <Globe className="h-8 w-8 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Global Access</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Track parcels from anywhere in the world with our decentralized tracking system.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Parcels Section */}
      {isConnected && recentParcels.length > 0 && (
        <section className="py-16 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                <TrendingUp className="h-8 w-8" />
                <span>Your Recent Parcels</span>
              </h2>
              <Link
                href="/dashboard"
                className="text-primary-600 dark:text-primary-400 hover:underline"
              >
                View All
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentParcels.map((parcel) => (
                <ParcelCard key={parcel.parcelId} parcel={parcel} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stats Section */}
      <section className="py-16 px-4 bg-white/50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">1000+</div>
              <div className="text-gray-600 dark:text-gray-400">Parcels Tracked</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">50+</div>
              <div className="text-gray-600 dark:text-gray-400">Companies</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">99.9%</div>
              <div className="text-gray-600 dark:text-gray-400">Uptime</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">24/7</div>
              <div className="text-gray-600 dark:text-gray-400">Support</div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

