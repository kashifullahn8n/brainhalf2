"use client";
import React from 'react';
import FAQ, { FAQItem } from '../components/FAQ';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';

const FAQPage: React.FC = () => {
    const allFaqs: FAQItem[] = [
        {
            q: "Is Brainhalf really free?",
            a: "Yes. Our core mission is to level the professional playing field. All current features, including the AI CV Builder and OCR tools, are free to use during our global beta phase."
        },
        {
            q: "Is my data secure?",
            a: "Completely. We use industry-standard encryption. Your uploaded documents and personal information are processed securely and never sold to third parties."
        },
        {
            q: "Are my files used to train AI models?",
            a: "No. Unlike many other platforms, we do not use your private CVs or documents to train public AI models. Your data remains your own."
        },
        {
            q: "How does the AI CV Builder work?",
            a: "It uses advanced LLMs to analyze your raw text and rephrase it into high-impact, ATS-friendly bullet points that highlight your achievements effectively."
        },
        {
            q: "Is the ATS scoring accurate?",
            a: "Our ATS simulator is calibrated against the leading systems used by Fortune 500 companies. While no simulation is 100% perfect, it provides highly reliable feedback for optimization."
        },
        {
            q: "Do you add watermarks to the exported PDFs?",
            a: "Never. Your professional documents belong to you. We believe in providing clean, professional exports without any Brainhalf branding."
        },
        {
            q: "What is the maximum file size for uploads?",
            a: "Currently, we support files up to 10MB. This is more than sufficient for high-resolution CVs and multi-page professional documents."
        },
        {
            q: "Can I use Brainhalf as a guest without an account?",
            a: "Yes, you can use most tools as a guest. However, creating a free account allows you to save your progress, manage multiple CVs, and access advanced AI features."
        },
        {
            q: "Where is my data hosted?",
            a: "We use secure, enterprise-grade cloud servers located in the US and Europe to ensure fast access and compliance with international data protection standards."
        },
        {
            q: "Wait, if it's free now, will it stay free forever?",
            a: "Our 'Guest' and 'Professional Beta' tiers will always remain free for current users. Future advanced enterprise features may be introduced as premium options."
        },
        {
            q: "What is your refund policy?",
            a: "Currently, since all our services are free, there are no charges to refund. If we introduce paid tiers, we will provide a clear 14-day refund policy."
        },
        {
            q: "How does the PII Redactor work?",
            a: "Our AI automatically identifies and masks Personable Identifiable Information (Names, Emails, Phones) from documents, allowing for truly anonymous hiring processes."
        },
        {
            q: "Can I delete my account and data?",
            a: "Yes. We respect your right to be forgotten. You can delete your account and all associated data instantly from your profile settings."
        },
        {
            q: "Does the builder support international languages?",
            a: "Currently, we are optimized for English, French, and German. We are rapidly expanding support for more languages to serve our global audience."
        },
        {
            q: "Can I extract data from complex tables in my CV?",
            a: "Yes, our OCR technology is specifically trained to handle complex document structures, including nested tables and multi-column layouts."
        },
        {
            q: "How can I contact support?",
            a: "You can reach our dedicated support team 24/7 at support@brainhalf.com. We typically respond within 12-24 hours."
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 pt-28 pb-20 px-4">
            <SEO 
                title="Frequently Asked Questions" 
                description="Everything you need to know about Brainhalf AI CV Builder, data security, and ATS optimization."
                canonical="/faq"
            />
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                     <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl font-extrabold text-slate-900 mb-4"
                    >
                        FAQ <span className="text-emerald-500">Center</span>
                    </motion.h1>
                    <p className="text-lg text-slate-500">Comprehensive answers to help you master your professional journey.</p>
                </div>
                
                <FAQ items={allFaqs} />
                
                <div className="mt-16 p-8 bg-white rounded-3xl border border-slate-200 text-center shadow-sm">
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Still have questions?</h3>
                    <p className="text-slate-500 mb-6 font-medium">We're here to help you succeed. Our support team is available 24/7.</p>
                    <a 
                        href="mailto:support@brainhalf.com" 
                        className="inline-flex items-center justify-center px-8 py-3 bg-slate-900 text-white font-semibold rounded-2xl hover:bg-slate-800 transition-colors"
                    >
                        Contact Support
                    </a>
                </div>
            </div>
        </div>
    );
};

export default FAQPage;
