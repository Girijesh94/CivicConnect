"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuthStore } from '@/store/useAuthStore';
import { MapPin, Users, Calendar, ArrowLeft, MessageSquare, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface Comment {
  _id: string;
  user: { _id: string; name: string; avatar: string };
  text: string;
  createdAt: string;
}

interface Initiative {
  _id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  date: string;
  volunteersNeeded: number;
  creator: { _id: string; name: string; avatar: string };
  participants: { _id: string; name: string; avatar: string }[];
  comments: Comment[];
  status: string;
}

export default function InitiativeDetail() {
  const { id } = useParams();
  const [initiative, setInitiative] = useState<Initiative | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, token } = useAuthStore();
  const router = useRouter();

  const fetchInitiative = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/initiatives/${id}`);
      setInitiative(res.data);
    } catch (error) {
      console.error('Error fetching initiative:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInitiative();
  }, [id]);

  const handleJoin = async () => {
    if (!user) return router.push('/login');
    try {
      await axios.post(`http://localhost:5000/api/initiatives/${id}/join`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchInitiative(); // Refresh
    } catch (error) {
      console.error('Failed to join:', error);
    }
  };

  const handleLeave = async () => {
    if (!user) return router.push('/login');
    try {
      await axios.post(`http://localhost:5000/api/initiatives/${id}/leave`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchInitiative(); // Refresh
    } catch (error) {
      console.error('Failed to leave:', error);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return router.push('/login');
    if (!commentText.trim()) return;

    setIsSubmitting(true);
    try {
      await axios.post(`http://localhost:5000/api/initiatives/${id}/comments`, { text: commentText }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCommentText('');
      fetchInitiative(); // Refresh comments
    } catch (error) {
      console.error('Failed to post comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!initiative) {
    return <div className="text-center mt-20 text-xl font-medium">Initiative not found</div>;
  }

  const isJoined = user && initiative.participants.some(p => p._id === user.id);
  const isCreator = user && initiative.creator._id === user.id;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header section with solid color */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <Link href="/initiatives" className="inline-flex items-center text-blue-100 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Explore
          </Link>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md text-sm font-semibold uppercase tracking-wider rounded-full shadow-sm mb-4">
                {initiative.category}
              </span>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">{initiative.title}</h1>
              <div className="flex flex-wrap items-center gap-6 text-blue-100">
                <span className="flex items-center"><MapPin className="w-5 h-5 mr-2" /> {initiative.location}</span>
                <span className="flex items-center"><Calendar className="w-5 h-5 mr-2" /> {new Date(initiative.date).toLocaleDateString()}</span>
                <span className="flex items-center"><Users className="w-5 h-5 mr-2" /> {initiative.participants.length} / {initiative.volunteersNeeded} Volunteers</span>
              </div>
            </div>
            
            <div className="flex-shrink-0">
              {isCreator ? (
                <Button className="bg-white text-blue-600 hover:bg-gray-100 py-6 px-8 rounded-xl font-bold text-lg" disabled>
                  You Organized This
                </Button>
              ) : isJoined ? (
                <Button variant="outline" onClick={handleLeave} className="border-white text-white hover:bg-white/10 py-6 px-8 rounded-xl font-bold text-lg">
                  Leave Initiative
                </Button>
              ) : (
                <Button onClick={handleJoin} className="bg-white text-blue-600 hover:bg-gray-100 py-6 px-8 rounded-xl font-bold text-lg shadow-lg">
                  Join Initiative
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About this Initiative</h2>
            <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">{initiative.description}</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <MessageSquare className="w-6 h-6 mr-3 text-blue-500" />
                Discussion ({initiative.comments?.length || 0})
              </h2>
            </div>

            {/* Comment Form */}
            {user ? (
              <form onSubmit={handleComment} className="mb-8 flex gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold flex-shrink-0">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-grow">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
                <Button type="submit" disabled={isSubmitting || !commentText.trim()} className="rounded-xl h-[46px] px-6">
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            ) : (
              <div className="mb-8 p-4 bg-gray-50 rounded-xl text-center">
                <p className="text-gray-600 mb-2">Sign in to join the discussion.</p>
                <Link href="/login">
                  <Button variant="outline">Log in</Button>
                </Link>
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-6">
              {initiative.comments?.length > 0 ? (
                initiative.comments.map((comment) => (
                  <div key={comment._id} className="flex gap-4">
                    <img src={comment.user.avatar || 'https://i.pravatar.cc/150'} alt="avatar" className="w-10 h-10 rounded-full object-cover border border-gray-200" />
                    <div className="flex-grow">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="font-semibold text-gray-900">{comment.user.name}</span>
                        <span className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-gray-700">{comment.text}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No comments yet. Be the first to start the discussion!
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Organizer */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Organizer</h3>
            <div className="flex items-center gap-4">
              <img src={initiative.creator.avatar || 'https://i.pravatar.cc/150'} alt="avatar" className="w-12 h-12 rounded-full border border-gray-200" />
              <div>
                <p className="font-semibold text-gray-900">{initiative.creator.name}</p>
                <p className="text-sm text-gray-500">Community Leader</p>
              </div>
            </div>
          </motion.div>

          {/* Volunteers */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Volunteers ({initiative.participants.length})</h3>
            </div>
            
            {initiative.participants.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {initiative.participants.map(p => (
                  <div key={p._id} className="relative group cursor-pointer">
                    <img src={p.avatar || 'https://i.pravatar.cc/150'} alt={p.name} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {p.name}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No volunteers yet. Join to help out!</p>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
