"use client";

import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from './ui/button';
import { motion } from 'framer-motion';

export default function Navbar() {
  const { user, logout } = useAuthStore();

  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2">
            <motion.div 
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.3 }}
              className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold"
            >
              U
            </motion.div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              UnityAction
            </span>
          </Link>

          <div className="flex items-center space-x-4">
            <Link href="/initiatives" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
              Explore
            </Link>
            {user ? (
              <div className="flex items-center space-x-6">
                <Link href="/profile" className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <span className="hidden sm:inline">Profile</span>
                </Link>
                <button 
                  onClick={logout}
                  className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex space-x-3">
                <Link href="/login">
                  <Button variant="outline" className="rounded-full">Log in</Button>
                </Link>
                <Link href="/register">
                  <Button className="rounded-full bg-blue-600 hover:bg-blue-700 text-white">Sign up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
