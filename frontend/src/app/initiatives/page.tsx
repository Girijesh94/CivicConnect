"use client";

import { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { MapPin, Users, Calendar, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';

interface Initiative {
  _id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  date: string;
  volunteersNeeded: number;
  participants: string[];
  status: string;
}

export default function InitiativesFeed() {
  const [initiatives, setInitiatives] = useState<Initiative[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchInitiatives = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/initiatives');
        setInitiatives(res.data);
      } catch (error) {
        console.error('Error fetching initiatives:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitiatives();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Community Initiatives</h1>
            <p className="mt-2 text-lg text-gray-600">Discover and join local projects making a real difference.</p>
          </div>
          {user && (
            <Link href="/initiatives/create">
              <Button className="rounded-full shadow-md hover:shadow-lg transition-all flex items-center gap-2">
                <Plus className="w-5 h-5" /> Start Initiative
              </Button>
            </Link>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {initiatives.length > 0 ? (
              initiatives.map((initiative) => (
                <motion.div 
                  key={initiative._id}
                  variants={itemVariants}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group flex flex-col"
                >
                  <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
                    {/* Placeholder for actual image */}
                    <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold uppercase tracking-wider rounded-full shadow-sm">
                        {initiative.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 flex-grow flex flex-col">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {initiative.title}
                    </h3>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-4 flex-grow">
                      {initiative.description}
                    </p>
                    
                    <div className="space-y-2 mb-6">
                      <div className="flex items-center text-sm text-gray-500">
                        <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                        {initiative.location}
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                        {new Date(initiative.date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Users className="w-4 h-4 mr-2 text-gray-400" />
                        {initiative.participants?.length || 0} / {initiative.volunteersNeeded} Volunteers Joined
                      </div>
                    </div>
                    
                    <Link href={`/initiatives/${initiative._id}`} className="mt-auto block w-full">
                      <Button variant="outline" className="w-full rounded-xl hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-all">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No initiatives found</h3>
                <p className="text-gray-500 mb-6">Be the first to create a positive impact in your community!</p>
                {user ? (
                  <Link href="/initiatives/create">
                    <Button>Create Initiative</Button>
                  </Link>
                ) : (
                  <Link href="/login">
                    <Button>Log in to Create</Button>
                  </Link>
                )}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
