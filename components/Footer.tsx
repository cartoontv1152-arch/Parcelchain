import Link from 'next/link';
import { Package, Github, Twitter, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Package className="h-6 w-6 text-primary-400" />
              <span className="text-xl font-bold text-white">ParcelChain</span>
            </div>
            <p className="text-sm text-gray-400">
              Decentralized parcel tracking powered by Polygon blockchain. 
              Immutable, transparent, and secure.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-primary-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-primary-400 transition-colors">
                  Track Parcel
                </Link>
              </li>
              <li>
                <Link href="/create" className="hover:text-primary-400 transition-colors">
                  Create Parcel
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-primary-400 transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">For Companies</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/company" className="hover:text-primary-400 transition-colors">
                  Company Dashboard
                </Link>
              </li>
              <li>
                <Link href="/scanner" className="hover:text-primary-400 transition-colors">
                  Scanner
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Network</h3>
            <div className="space-y-2 text-sm">
              <p className="text-gray-400">Polygon Amoy Testnet</p>
              <p className="text-gray-400">Chain ID: 80002</p>
              <div className="flex space-x-4 mt-4">
                <a href="#" className="hover:text-primary-400 transition-colors" title="GitHub">
                  <Github className="h-5 w-5" />
                </a>
                <a href="#" className="hover:text-primary-400 transition-colors" title="Twitter">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href="#" className="hover:text-primary-400 transition-colors" title="Email">
                  <Mail className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} ParcelChain. Built on Polygon blockchain.</p>
        </div>
      </div>
    </footer>
  );
}

