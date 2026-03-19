import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Mail, MessageSquare, Clock, Send, ExternalLink, CheckCircle2, Loader2 } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../config';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSent, setIsSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post(`${API_URL}/contact`, formData);
      setIsSent(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen bg-[#F3F4F4] text-slate-700 py-20 px-6">
      <Helmet>
        <title>Contact Us | Brain Half</title>
        <meta name="description" content="Get in touch with the Brain Half team. We are here to help you with any questions about our AI CV builder, PDF tools, and document extractor." />
        <meta name="keywords" content="contact Brain Half, support, AI tools help, CV builder support" />
        <link rel="canonical" href="https://brainhalf.com/contact-us" />
        <meta property="og:title" content="Contact Us | Brain Half" />
        <meta property="og:description" content="Get in touch with the Brain Half team. We are here to help you." />
        <meta property="og:url" content="https://brainhalf.com/contact-us" />
        <meta property="og:image" content="https://brainhalf.com/logo.webp" />
      </Helmet>

      <div className="max-w-5xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">
            Get in <span className="text-emerald-600">Touch</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Have questions about our AI tools? Our team is here to support your career journey.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Contact Methods */}
          <div className="md:col-span-1 space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-[#F3F4F4] p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mb-4">
                <Mail size={24} />
              </div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">Email Support</h2>
              <p className="text-sm text-slate-500 mb-4">Responsive support within 24 hours.</p>
              <a 
                href="mailto:support@brainhalf.com" 
                className="text-emerald-600 font-bold hover:underline flex items-center gap-2"
              >
                support@brainhalf.com
                <ExternalLink size={14} />
              </a>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-[#F3F4F4] p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-4">
                <MessageSquare size={24} />
              </div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">Live Chat</h2>
              <p className="text-sm text-slate-500 mb-4">Available for premium members.</p>
              <button className="text-blue-600 font-bold hover:underline flex items-center gap-2" type="button">
                Open Chat Assistant
                <ExternalLink size={14} />
              </button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-[#F3F4F4] p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-[#F3F4F4] rounded-2xl flex items-center justify-center text-slate-600 mb-4">
                <Clock size={24} />
              </div>
              <h2 className="text-lg font-bold text-slate-900 mb-1">Office Hours</h2>
              <p className="text-sm text-slate-500">
                Mon - Fri: 9am - 6pm EST<br />
                Weekend: Support via Email
              </p>
            </motion.div>
          </div>

          {/* Contact Form */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="md:col-span-2 bg-[#F3F4F4] p-8 md:p-10 rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 min-h-[500px] flex flex-col justify-center"
          >
            {isSent ? (
               <motion.div 
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 className="text-center py-10"
               >
                 <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center text-emerald-600 mx-auto mb-6">
                   <CheckCircle2 size={40} />
                 </div>
                 <h2 className="text-3xl font-black text-slate-900 mb-4">Message Sent!</h2>
                 <p className="text-slate-500 mb-8 max-w-sm mx-auto">
                   Thank you for reaching out. Our team will review your message and get back to you shortly.
                 </p>
                 <button 
                  onClick={() => setIsSent(false)}
                  className="px-8 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all"
                 >
                   Send Another Message
                 </button>
               </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                    <input 
                      type="text" 
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      className="w-full px-6 py-4 bg-[#F3F4F4] border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                    <input 
                      type="email" 
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      className="w-full px-6 py-4 bg-[#F3F4F4] border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Subject</label>
                  <input 
                    type="text" 
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="How can we help?"
                    className="w-full px-6 py-4 bg-[#F3F4F4] border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Message</label>
                  <textarea 
                    rows={4}
                    name="message"
                    required
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us more about your inquiry..."
                    className="w-full px-6 py-4 bg-[#F3F4F4] border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none resize-none"
                  />
                </div>

                {error && <p className="text-xs font-bold text-red-500 px-1">{error}</p>}

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-3 group disabled:opacity-70"
                >
                  {loading ? (
                    <Loader2 size={24} className="animate-spin" />
                  ) : (
                    <>
                      Send Message
                      <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};
