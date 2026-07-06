"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Send, MessageSquare, ShieldCheck, Clock } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTheme } from '@/context/ThemeContext';
import Navbar from '@/components/layout/Navbar';
import axiosInstance from '@/lib/axios';

const faqs = [
  {
    question: 'How do I get started as a freelancer?',
    answer: 'Sign up for an account, complete your profile, and start browsing available gigs. You can also set up your portfolio to attract potential clients.'
  },
  {
    question: 'How does the payment system work?',
    answer: 'We use an escrow system where client payments are held securely until the work is completed and approved. This ensures both parties are protected.'
  },
  {
    question: 'What if I have a dispute with a client?',
    answer: 'Our support team is available 24/7 to help resolve any disputes. We review all cases carefully and work to find a fair solution for both parties.'
  },
  {
    question: 'Are the freelancers on AssuredGig verified?',
    answer: 'Yes. Every user on the platform is vetted and verified, so you can collaborate with confidence and skip the scams.'
  }
];

const contactCards = [
  { icon: Mail, title: 'Email', value: 'assuredgig@gmail.com' },
  { icon: MapPin, title: 'Location', value: 'Delhi, India' },
  { icon: ShieldCheck, title: 'Support', value: '24/7 dispute resolution' },
];

export default function ContactPage() {
  const [form, setForm] = useState<{ name: string; email: string; message: string }>({
    name: '',
    email: '',
    message: ''
  });
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name === "" || form.email === "" || form.message === "") {
      return;
    }
    axiosInstance.post('/client/feedback/', form)
      .then(() => {
        setForm({ name: '', email: '', message: '' });
        setSent(true);
        setTimeout(() => setSent(false), 4000);
      })
      .catch(error => {
        console.error('Error submitting form:', error);
      });
  };

  const { theme, mounted } = useTheme();
  if (!mounted) {
    return null;
  }
  const light = theme === 'light';

  const inputClass = light
    ? 'bg-white border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-cyan-500 focus:ring-cyan-500/40'
    : 'bg-[#0d1117] border-white/10 text-[#f0f6fc] placeholder:text-gray-500 focus:border-cyan-400 focus:ring-cyan-400/30';
  const labelClass = light ? 'block text-sm font-medium text-gray-700 mb-2' : 'block text-sm font-medium text-gray-300 mb-2';

  return (
    <>
      <Navbar />
      <div className={light ? 'min-h-screen w-full bg-white' : 'min-h-screen w-full bg-black'}>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 ag-grid" />
          <div className="pointer-events-none absolute inset-0">
            <div className="ag-aurora left-1/2 top-[-8rem] h-[28rem] w-[28rem] -translate-x-1/2" />
          </div>
          <div className="relative max-w-5xl mx-auto px-6 pt-36 pb-16 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="ag-pill">
                <MessageSquare className="h-3.5 w-3.5" />
                We usually reply within a day
              </span>
              <h1 className={`mt-6 text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight ${light ? 'text-gray-900' : 'text-white'}`}>
                Get in <span className="ag-gradient-text">Touch</span>
              </h1>
              <p className={`mt-5 text-lg sm:text-xl max-w-2xl mx-auto ${light ? 'text-gray-600' : 'text-gray-400'}`}>
                Have questions? We&apos;d love to hear from you. Send us a message and we&apos;ll respond as soon as possible.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Contact grid */}
        <section className="px-6 pb-20">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-5 gap-8">
            {/* Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="lg:col-span-3 ag-card rounded-2xl p-8 sm:p-10"
            >
              <h2 className={`text-2xl font-semibold mb-1 ${light ? 'text-gray-900' : 'text-white'}`}>Send us a message</h2>
              <p className={`text-sm mb-8 ${light ? 'text-gray-500' : 'text-gray-400'}`}>Fill in the form and our team will get back to you.</p>
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className={labelClass}>Your Name</label>
                    <Input id="name" type="text" placeholder="John Doe" value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="email" className={labelClass}>Email Address</label>
                    <Input id="email" type="email" placeholder="john@example.com" value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label htmlFor="message" className={labelClass}>Message</label>
                  <Textarea id="message" placeholder="Tell us how we can help..." value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    className={`min-h-[160px] ${inputClass}`} />
                </div>
                <Button type="submit"
                  className="w-full bg-gradient-to-r from-cyan-400 to-cyan-500 text-white hover:from-cyan-500 hover:to-cyan-600 shadow-lg shadow-cyan-500/20">
                  <Send className="w-4 h-4 mr-2" />
                  {sent ? 'Message sent — thank you!' : 'Send Message'}
                </Button>
              </form>
            </motion.div>

            {/* Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="lg:col-span-2 space-y-4"
            >
              {contactCards.map(({ icon: Icon, title, value }) => (
                <div key={title} className="ag-card rounded-2xl p-6 flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${light ? 'bg-cyan-50 border border-cyan-100' : 'bg-cyan-500/10 border border-cyan-500/20'}`}>
                    <Icon className={light ? 'w-5 h-5 text-cyan-600' : 'w-5 h-5 text-cyan-400'} />
                  </div>
                  <div>
                    <h3 className={`text-sm font-medium ${light ? 'text-gray-500' : 'text-gray-400'}`}>{title}</h3>
                    <p className={`mt-0.5 font-semibold ${light ? 'text-gray-900' : 'text-white'}`}>{value}</p>
                  </div>
                </div>
              ))}

              {/* Business hours */}
              <div className="ag-card rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Clock className={light ? 'w-5 h-5 text-cyan-600' : 'w-5 h-5 text-cyan-400'} />
                  <h3 className={`font-semibold ${light ? 'text-gray-900' : 'text-white'}`}>Business Hours</h3>
                </div>
                <div className="space-y-3 text-sm">
                  {[['Monday - Friday', '9:00 AM - 6:00 PM'], ['Saturday', '10:00 AM - 4:00 PM'], ['Sunday', 'Closed']].map(([d, h]) => (
                    <div key={d} className="flex justify-between">
                      <span className={light ? 'text-gray-500' : 'text-gray-400'}>{d}</span>
                      <span className={light ? 'text-gray-900 font-medium' : 'text-white font-medium'}>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FAQ */}
        <section className={`px-6 py-20 ${light ? 'bg-gray-50' : 'bg-[#0a0a0a]'}`}>
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-center mb-14"
            >
              <span className="ag-pill">FAQ</span>
              <h2 className={`mt-6 text-3xl md:text-4xl font-bold ${light ? 'text-gray-900' : 'text-white'}`}>
                Frequently asked questions
              </h2>
              <p className={`mt-4 text-lg max-w-2xl mx-auto ${light ? 'text-gray-600' : 'text-gray-400'}`}>
                Find answers to common questions about our platform
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-5">
              {faqs.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  viewport={{ once: true }}
                  className="ag-card rounded-2xl p-6"
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${light ? 'bg-cyan-50' : 'bg-cyan-500/10'}`}>
                      <MessageSquare className={light ? 'w-4 h-4 text-cyan-600' : 'w-4 h-4 text-cyan-400'} />
                    </div>
                    <div>
                      <h3 className={`text-lg font-semibold mb-1.5 ${light ? 'text-gray-900' : 'text-white'}`}>{faq.question}</h3>
                      <p className={light ? 'text-gray-600 text-sm leading-relaxed' : 'text-gray-400 text-sm leading-relaxed'}>{faq.answer}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
