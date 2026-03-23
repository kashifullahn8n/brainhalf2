import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Mail, MessageSquare, Clock, Send, ExternalLink, CheckCircle2, Loader2 } from 'lucide-react';
import SEO from '../components/SEO';
import axios from '../lib/axios';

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
      await axios.post(`contact`, formData);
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
    <div className=\"min-h-screen bg-slate-50 text-slate-700 py-20 px-6 relative overflow-hidden\">
      <SEO
        title=\"Contact Us\"
        description=\"Get in touch with the Brainhalf team for support or inquiries about our AI-powered career tools.\"
        canonical=\"/contact\"
      />

      {/* Background Blobs */}
      <div className=\"fixed inset-0 pointer-events-none z-0\">
          <motion.div
              animate={{ y: [0, 20, 0], x: [0, 10, 0] }}
              transition={{ duration: 15, repeat: Infinity, ease: \"linear\" }}
              className=\"absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-100/30 rounded-full blur-[120px]\"
          />
          <motion.div
              animate={{ y: [0, -20, 0], x: [0, -10, 0] }}
              transition={{ duration: 18, repeat: Infinity, ease: \"linear\" }}
              className=\"absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]\"
          />
          <div className=\"absolute inset-0\" style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.025) 1px, transparent 0)`,
              backgroundSize: '32px 32px',
          }} />
      </div>

      <div className=\"max-w-6xl mx-auto relative z-10\">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className=\"text-center mb-16\"
        >
          <div className=\"inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest mb-6\">
              <MessageSquare size={12} />
              Support Center
          </div>
          <h1 className=\"text-4xl md:text-6xl font-black text-slate-900 tracking-tighter mb-6\">
            Get in <span className=\"text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500\">Touch</span>
          </h1>
          <p className=\"text-lg text-slate-500 max-w-2xl mx-auto font-medium\">
            Have questions about our AI tools? Our professional support team is here to accelerate your career journey.
          </p>
        </motion.div>

        <div className=\"grid grid-cols-1 md:grid-cols-3 gap-10\">
          {/* Contact Methods */}
          <div className=\"md:col-span-1 space-y-6\">
            {[
              {
                icon: <Mail size={24} />,
                title: 'Email Support',
                desc: 'Response within 24 hours',
                link: 'support@brainhalf.com',
                href: 'mailto:support@brainhalf.com',
                color: 'emerald'
              },
              {
                icon: <MessageSquare size={24} />,
                title: 'Live Assistant',
                desc: 'Available for premium users',
                link: 'Open Chat',
                color: 'blue'
              },
              {
                icon: <Clock size={24} />,
                title: 'Office Hours',
                desc: 'Mon-Fri: 9am - 6pm EST',
                link: 'Eastern Time',
                color: 'slate'
              }
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className=\"bg-white/40 backdrop-blur-2xl p-8 rounded-[2rem] border border-white/20 shadow-2xl shadow-emerald-500/5 group hover:border-emerald-200 transition-all\"
              >
                <div className={`w-14 h-14 rounded-2xl bg-${item.color}-500/10 flex items-center justify-center text-${item.color}-600 mb-6 group-hover:scale-110 transition-transform`}>
                  {item.icon}
                </div>
                <h2 className=\"text-xl font-black text-slate-900 mb-2\">{item.title}</h2>
                <p className=\"text-sm text-slate-500 mb-6 font-medium\">{item.desc}</p>
                {item.href ? (
                  <a href={item.href} className=\"text-emerald-600 font-black text-xs uppercase tracking-widest hover:underline flex items-center gap-2\">
                    {item.link} <ExternalLink size={14} />
                  </a>
                ) : (
                  <span className=\"text-slate-400 font-black text-xs uppercase tracking-widest flex items-center gap-2\">
                    {item.link}
                  </span>
                )}
              </motion.div>
            ))}
          </div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className=\"md:col-span-2 bg-white/40 backdrop-blur-3xl p-10 md:p-14 rounded-[2.5rem] border border-white/20 shadow-2xl shadow-emerald-500/5 min-h-[600px] flex flex-col justify-center relative overflow-hidden\"
          >
            <div className=\"absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full -mr-32 -mt-32 blur-3xl\" />

            {isSent ? (
               <motion.div
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 className=\"text-center py-10 relative z-10\"
               >
                 <div className=\"w-24 h-24 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-600 mx-auto mb-8 shadow-xl shadow-emerald-500/10\">
                   <CheckCircle2 size={48} />
                 </div>
                 <h2 className=\"text-4xl font-black text-slate-900 mb-4 tracking-tight\">Message Sent!</h2>
                 <p className=\"text-lg text-slate-500 mb-10 max-w-sm mx-auto font-medium\">
                   Thank you for reaching out. Our team will review your inquiry and get back to you shortly.
                 </p>
                 <button
                  onClick={() => setIsSent(false)}
                  className=\"px-10 py-4.5 bg-slate-900 text-white text-sm font-black uppercase tracking-widest rounded-2xl hover:bg-black transition-all shadow-2xl shadow-slate-200 active:scale-95\"
                 >
                   Send Another Message
                 </button>
               </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className=\"space-y-8 relative z-10\">
                <div className=\"grid grid-cols-1 sm:grid-cols-2 gap-8\">
                  <div className=\"space-y-2.5\">
                    <label className=\"text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1\">Full Name</label>
                    <input
                      type=\"text\"
                      name=\"name\"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder=\"John Doe\"
                      className=\"w-full px-7 py-4.5 bg-slate-50/50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium\"
                    />
                  </div>
                  <div className=\"space-y-2.5\">
                    <label className=\"text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1\">Email Address</label>
                    <input
                      type=\"email\"
                      name=\"email\"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder=\"john@example.com\"
                      className=\"w-full px-7 py-4.5 bg-slate-50/50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium\"
                    />
                  </div>
                </div>

                <div className=\"space-y-2.5\">
                  <label className=\"text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1\">Subject</label>
                  <input
                    type=\"text\"
                    name=\"subject\"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder=\"How can we help?\"
                    className=\"w-full px-7 py-4.5 bg-slate-50/50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 focus:bg-white transition-all outline-none font-medium\"
                  />
                </div>

                <div className=\"space-y-2.5\">
                  <label className=\"text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1\">Message</label>
                  <textarea
                    rows={4}
                    name=\"message\"
                    required
                    value={formData.message}
                    onChange={handleChange}
                    placeholder=\"Tell us more about your inquiry...\"
                    className=\"w-full px-7 py-4.5 bg-slate-50/50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 focus:bg-white transition-all outline-none resize-none font-medium\"
                  />
                </div>

                {error && <p className=\"text-xs font-bold text-red-500 px-1\">{error}</p>}

                <button
                  type=\"submit\"
                  disabled={loading}
                  className=\"w-full py-5 bg-slate-900 hover:bg-black text-white text-sm font-black uppercase tracking-widest rounded-2xl transition-all shadow-2xl shadow-slate-200 flex items-center justify-center gap-3 group disabled:opacity-70 active:scale-95\"
                >
                  {loading ? (
                    <Loader2 size={24} className=\"animate-spin\" />
                  ) : (
                    <>
                      Send Message
                      <Send size={18} className=\"group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform\" />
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
