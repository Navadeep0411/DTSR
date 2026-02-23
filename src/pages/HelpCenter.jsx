import { useState } from 'react';
import { HelpCircle, Send, CheckCircle, ChevronDown, ChevronUp, MessageSquare, Phone, Mail } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

const faqs = [
    {
        q: 'How do I report a civic issue?',
        a: 'Log in with your Google account, then click "Report Issue" in the navigation. Fill in the type of problem, write a description, upload a photo of the issue, and share your current location. All four fields are required for submission.'
    },
    {
        q: 'Who receives my complaint?',
        a: 'Your complaint is automatically routed to the mandal-level admin responsible for your area. They are notified and will take appropriate action.'
    },
    {
        q: 'How long does it take to resolve an issue?',
        a: 'Resolution time depends on the complexity of the issue. Minor issues like broken streetlights are typically resolved within 2–5 days. You can track status in real-time on the Dashboard.'
    },
    {
        q: 'Can I track my complaint?',
        a: 'Yes! Go to the Dashboard to see all reported issues and their current status — Pending, In Progress, or Resolved. The admin will also post a photo when the issue is resolved.'
    },
    {
        q: 'What happens after the issue is resolved?',
        a: 'The mandal admin will update the status and upload a photo as proof of resolution. You can view this on the Dashboard under your reported issue.'
    },
    {
        q: 'Is my personal data safe?',
        a: 'Yes. We only collect data necessary for civic reporting (name, email, location, photos). Data is shared only with designated government admins. Please read our Privacy Policy for full details.'
    },
    {
        q: 'What types of issues can I report?',
        a: 'You can report: Potholes, Garbage Overflow, Streetlight Failures, Water Leakage, Drainage Issues, and any other civic problem. Select "Other" for issues not in the list.'
    }
];

export default function HelpCenter() {
    const [openFaq, setOpenFaq] = useState(null);
    const [form, setForm] = useState({ name: '', email: '', question: '' });
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.question) return;
        setSubmitting(true);
        setError('');
        try {
            await addDoc(collection(db, 'helpMessages'), {
                name: form.name,
                email: form.email,
                question: form.question,
                timestamp: new Date().toISOString(),
                status: 'open'
            });
            setSubmitted(true);
        } catch (err) {
            console.error(err);
            setError('Failed to send your question. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
            {/* Hero */}
            <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white py-16 px-4 text-center">
                <div className="max-w-3xl mx-auto">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-6">
                        <HelpCircle className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold mb-4">Help Center</h1>
                    <p className="text-blue-200 text-lg max-w-xl mx-auto">
                        Find answers to common questions or send us your query — we'll route it to your area admin.
                    </p>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

                    {/* FAQ Section */}
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <MessageSquare className="w-6 h-6 text-blue-600" />
                            Frequently Asked Questions
                        </h2>
                        <div className="space-y-3">
                            {faqs.map((faq, idx) => (
                                <div key={idx} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                                    <button
                                        className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
                                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                    >
                                        <span className="font-semibold text-gray-900 pr-4">{faq.q}</span>
                                        {openFaq === idx
                                            ? <ChevronUp className="w-5 h-5 text-blue-600 flex-shrink-0" />
                                            : <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                        }
                                    </button>
                                    {openFaq === idx && (
                                        <div className="px-5 pb-5">
                                            <p className="text-gray-600 text-sm leading-relaxed">{faq.a}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Contact Info */}
                        <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-100">
                            <h3 className="font-bold text-gray-900 mb-4">Other Ways to Reach Us</h3>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-gray-600">
                                    <Mail className="w-5 h-5 text-blue-600" />
                                    <span className="text-sm">support@civicconnect.in</span>
                                </div>
                                <div className="flex items-center gap-3 text-gray-600">
                                    <Phone className="w-5 h-5 text-blue-600" />
                                    <span className="text-sm">1800-XXX-XXXX (Mon–Fri, 9am–5pm)</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <Send className="w-6 h-6 text-blue-600" />
                            Ask a Question
                        </h2>

                        {submitted ? (
                            <div className="bg-green-50 border border-green-200 rounded-2xl p-10 text-center">
                                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-green-800 mb-2">Question Sent!</h3>
                                <p className="text-green-700 text-sm">
                                    Your question has been sent to your area admin. You'll receive a response at <strong>{form.email}</strong> within 2 business days.
                                </p>
                                <button
                                    onClick={() => { setSubmitted(false); setForm({ name: '', email: '', question: '' }); }}
                                    className="mt-6 px-6 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition"
                                >
                                    Ask Another Question
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 space-y-5">
                                {error && (
                                    <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg border border-red-100">
                                        {error}
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        placeholder="Full name"
                                        value={form.name}
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address <span className="text-red-500">*</span></label>
                                    <input
                                        type="email"
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        placeholder="your@email.com"
                                        value={form.email}
                                        onChange={e => setForm({ ...form, email: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Your Question <span className="text-red-500">*</span></label>
                                    <textarea
                                        rows={5}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition resize-none"
                                        placeholder="Describe your question or issue in detail..."
                                        value={form.question}
                                        onChange={e => setForm({ ...form, question: e.target.value })}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/25 disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {submitting ? 'Sending...' : (
                                        <>
                                            <Send className="w-4 h-4" />
                                            Send to Area Admin
                                        </>
                                    )}
                                </button>
                                <p className="text-xs text-gray-400 text-center">
                                    Your question will be sent directly to the mandal admin responsible for your area.
                                </p>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
