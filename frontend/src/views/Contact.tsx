"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Clock, Send, CheckCircle2, Loader2, HelpCircle } from 'lucide-react';
import SEO from '../components/SEO';
import axios from '../lib/axios';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [isSent, setIsSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post(`contact`, formData);
      setIsSent(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <div className="min-h-screen bg-[#f8fafc] pt-28 pb-20 px-4 sm:px-6">
      <SEO
        title="Contact Us — Brainhalf"
        description="Get in touch with the Brainhalf team for support or inquiries."
        canonical="/contact-us"
      />

      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <p className="text-xs font-black uppercase tracking-[0.25em] text-emerald-600 mb-4">Support</p>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 mb-5">
            Get in Touch
          </h1>
          <p className="text-lg text-slate-500 font-medium max-w-md mx-auto">
            Have a question or need help? Send us a message and we'll respond within 24 hours.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── Left: Contact Info ── */}
          <motion.div
            initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-1 space-y-4"
          >
            {/* Email */}
            <div className="bg-white rounded-3xl border border-slate-100 p-7 shadow-sm">
              <div className="w-12 h-12 bg-emerald-50 ring-1 ring-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mb-5">
                <Mail size={22} />
              </div>
              <h3 className="text-sm font-black text-slate-900 mb-1">Email Support</h3>
              <p className="text-xs text-slate-400 font-medium mb-3">We reply within 24 hours</p>
              <a
                href="mailto:support@brainhalf.com"
                className="text-sm font-black text-emerald-600 hover:text-emerald-700 transition-colors"
              >
                support@brainhalf.com
              </a>
            </div>

            {/* Office Hours */}
            <div className="bg-white rounded-3xl border border-slate-100 p-7 shadow-sm">
              <div className="w-12 h-12 bg-slate-50 ring-1 ring-slate-100 rounded-2xl flex items-center justify-center text-slate-500 mb-5">
                <Clock size={22} />
              </div>
              <h3 className="text-sm font-black text-slate-900 mb-1">Office Hours</h3>
              <p className="text-xs text-slate-400 font-medium mb-3">When we're available</p>
              <p className="text-sm font-black text-slate-700">Mon – Fri · 9am – 6pm</p>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Gulf Standard Time (GST)</p>
            </div>

            {/* Privacy note */}
            <div className="bg-emerald-50 rounded-3xl border border-emerald-100 p-6">
              <p className="text-xs font-bold text-emerald-700 leading-relaxed">
                🔒 Your message is encrypted and never shared with third parties.
              </p>
            </div>
          </motion.div>

          {/* ── Right: Form ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-8 sm:p-12"
          >
            <AnimatePresence mode="wait">
              {isSent ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center text-center py-16"
                >
                  <div className="w-20 h-20 bg-emerald-500 text-white rounded-3xl flex items-center justify-center mb-8 shadow-xl shadow-emerald-500/25">
                    <CheckCircle2 size={40} strokeWidth={1.5} />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 mb-3">Message Sent!</h2>
                  <p className="text-slate-500 font-medium mb-10 max-w-xs">
                    Thank you for reaching out. We'll get back to you within 24 hours.
                  </p>
                  <button
                    onClick={() => { setIsSent(false); setFormData({ name: '', email: '', subject: '', message: '' }); }}
                    className="px-8 py-3.5 bg-slate-900 hover:bg-black text-white text-sm font-black rounded-2xl transition-all active:scale-95"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                <form key="form" onSubmit={handleSubmit} className="space-y-7">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Full Name</label>
                      <input
                        type="text" name="name" required
                        value={formData.name} onChange={handleChange}
                        placeholder="John Doe"
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Email Address</label>
                      <input
                        type="email" name="email" required
                        value={formData.email} onChange={handleChange}
                        placeholder="john@example.com"
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Subject</label>
                    <input
                      type="text" name="subject" required
                      value={formData.subject} onChange={handleChange}
                      placeholder="How can we help?"
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Message</label>
                    <textarea
                      rows={5} name="message" required
                      value={formData.message} onChange={handleChange}
                      placeholder="Tell us more about your inquiry..."
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all resize-none"
                    />
                  </div>

                  {error && (
                    <div className="flex items-center gap-2.5 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs font-bold">
                      <HelpCircle size={15} className="shrink-0" />
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-3 py-4.5 bg-slate-900 hover:bg-emerald-600 text-white text-sm font-black uppercase tracking-wider rounded-2xl transition-all shadow-lg shadow-slate-900/10 disabled:opacity-60 active:scale-[0.99]"
                  >
                    {loading ? (
                      <Loader2 size={20} className="animate-spin" />
                    ) : (
                      <>
                        Send Message
                        <Send size={17} className="group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
