"use client";

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { MapPin, Calendar, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface Initiative {
  _id: string;
  title: string;
  category: string;
  location: string;
  date: string;
  status: string;
}

interface ProfileData {
  user: {
    _id: string;
    name: string;
    email: string;
    avatar: string;
    role: string;
    createdAt: string;
  };
  createdInitiatives: Initiative[];
  joinedInitiatives: Initiative[];
}

export default function Profile() {
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'joined' | 'created'>('joined');
  const { user, token } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfileData(res.data);
      } catch (error) {
        console.error('Failed to fetch profile', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user, token, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profileData) return null;

  const displayInitiatives = activeTab === 'joined' ? profileData.joinedInitiatives : profileData.createdInitiatives;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Profile Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-blue-100 to-indigo-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20"></div>
          
          <img src={profileData.user.avatar} alt="Profile" className="w-32 h-32 rounded-full border-4 border-white shadow-lg z-10" />
          
          <div className="text-center md:text-left z-10 flex-grow">
            <h1 className="text-3xl font-bold text-gray-900">{profileData.user.name}</h1>
            <p className="text-gray-500 mb-4">{profileData.user.email}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700">
                {profileData.user.role} Member
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-50 text-green-700">
                Joined {new Date(profileData.user.createdAt).getFullYear()}
              </span>
            </div>
          </div>
          
          <div className="z-10 grid grid-cols-2 gap-4 text-center">
            <div className="bg-gray-50 p-4 rounded-2xl">
              <p className="text-3xl font-bold text-blue-600">{profileData.joinedInitiatives.length}</p>
              <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">Joined</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-2xl">
              <p className="text-3xl font-bold text-indigo-600">{profileData.createdInitiatives.length}</p>
              <p className="text-sm text-gray-500 font-medium uppercase tracking-wider">Created</p>
            </div>
          </div>
        </motion.div>

        {/* Dashboard Tabs */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex border-b border-gray-200 mb-8">
            <button
              className={`px-8 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'joined' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
              onClick={() => setActiveTab('joined')}
            >
              Initiatives I've Joined
            </button>
            <button
              className={`px-8 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'created' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
              onClick={() => setActiveTab('created')}
            >
              Initiatives I've Created
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayInitiatives.length > 0 ? (
              displayInitiatives.map((init) => (
                <Link key={init._id} href={`/initiatives/${init._id}`}>
                  <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-100 group">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{init.title}</h3>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${init.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {init.status}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-500 flex items-center"><MapPin className="w-4 h-4 mr-2" /> {init.location}</p>
                      <p className="text-sm text-gray-500 flex items-center"><Calendar className="w-4 h-4 mr-2" /> {new Date(init.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-16 bg-white rounded-3xl border border-dashed border-gray-200">
                <CheckCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  {activeTab === 'joined' ? "You haven't joined any initiatives yet." : "You haven't created any initiatives yet."}
                </h3>
                <p className="text-gray-500 mb-6">Explore the platform and start making a difference today!</p>
                <Link href="/initiatives">
                  <Button>Explore Initiatives</Button>
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
