"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';

export interface FAQItem {
    q: string;
    a: string;
}

interface FAQProps {
    items: FAQItem[];
    title?: React.ReactNode;
    subtitle?: string;
    grid?: boolean;
    footerLink?: React.ReactNode;
}

const AccordionItem: React.FC<{ faq: FAQItem; index: number; isOpen: boolean; toggle: () => void }> = ({
    faq, index, isOpen, toggle,
}) => (
    <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.4, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="h-full"
    >
        <div
            className={`
                group rounded-2xl border transition-all duration-300 h-full
                ${isOpen
                    ? 'bg-white border-emerald-200/60 shadow-lg shadow-emerald-50/50'
                    : 'bg-white/60 backdrop-blur-sm border-slate-100 hover:border-slate-200 hover:shadow-md'
                }
            `}
        >
            <button
                onClick={toggle}
                className="w-full flex items-center gap-4 p-5 sm:p-6 text-left cursor-pointer h-full"
                aria-expanded={isOpen}
            >
                {/* Number badge */}
                <span
                    className={`
                        w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-colors duration-300
                        ${isOpen
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-100 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500'
                        }
                    `}
                >
                    {String(index + 1).padStart(2, '0')}
                </span>

                {/* Question */}
                <span className={`flex-1 text-base sm:text-lg font-semibold transition-colors duration-200 ${isOpen ? 'text-slate-900' : 'text-slate-700 group-hover:text-slate-900'}`}>
                    {faq.q}
                </span>

                {/* Chevron */}
                <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-colors duration-300 ${isOpen ? 'bg-emerald-50 text-emerald-500' : 'bg-slate-50 text-slate-300 group-hover:text-slate-500'}`}
                >
                    <ChevronDown size={16} />
                </motion.span>
            </button>

            {/* Answer */}
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                    >
                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pl-[4.25rem] sm:pl-[4.75rem]">
                            <p className="text-sm sm:text-[15px] text-slate-500 leading-relaxed font-medium">
                                {faq.a}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    </motion.div>
);

const FAQ: React.FC<FAQProps> = ({ items, title, subtitle, grid, footerLink }) => {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const toggle = (i: number) => setOpenIndex(prev => (prev === i ? null : i));

    return (
        <section className={`relative z-10 px-4 sm:px-6 lg:px-8 py-16 sm:py-24 ${grid ? 'max-w-7xl' : 'max-w-3xl'} mx-auto`}>
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="text-center mb-10 sm:mb-12"
            >
                {/* Icon pill */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 mb-5">
                    <HelpCircle size={14} className="text-emerald-500" />
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">FAQ</span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                    {title || <>Frequently Asked <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Questions</span></>}
                </h2>

                {subtitle && (
                    <p className="text-base text-slate-400 font-medium max-w-md mx-auto">
                        {subtitle}
                    </p>
                )}
            </motion.div>

            {/* Accordion */}
            <div className={`
                ${grid ? 'grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6' : 'space-y-3'}
            `}>
                {items.map((faq, i) => (
                    <AccordionItem
                        key={i}
                        faq={faq}
                        index={i}
                        isOpen={openIndex === i}
                        toggle={() => toggle(i)}
                    />
                ))}
            </div>

            {/* Bottom helper */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="text-center mt-12 space-y-4"
            >
                {footerLink && (
                    <div className="pt-4 border-t border-slate-100">
                        {footerLink}
                    </div>
                )}
                <p className="text-xs text-slate-400 font-medium">
                    Still have questions? <a href="mailto:support@brainhalf.com" className="text-emerald-500 hover:text-emerald-600 font-semibold transition-colors">Get in touch</a>
                </p>
            </motion.div>
        </section>
    );
};

export default FAQ;
