import { Shield } from 'lucide-react';

const Section = ({ title, children }) => (
    <div className="mb-10">
        <h2 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">{title}</h2>
        <div className="text-gray-600 space-y-3 text-sm leading-relaxed">{children}</div>
    </div>
);

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero */}
            <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white py-14 px-4 text-center">
                <div className="max-w-3xl mx-auto">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-5">
                        <Shield className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold mb-3">Privacy Policy</h1>
                    <p className="text-blue-200 text-base">Last updated: February 22, 2026</p>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 py-12">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">

                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-10">
                        <p className="text-blue-800 text-sm leading-relaxed">
                            <strong>Summary:</strong> Civic Connect is a civic issue reporting platform. We collect only the minimum data necessary to help you report problems and get them resolved. We do not sell, rent, or share your data with any commercial third parties.
                        </p>
                    </div>

                    <Section title="1. Who We Are">
                        <p>Civic Connect ("we", "our", "us") is a civic engagement platform that connects citizens with local government authorities (mandal-level admins) to report and resolve civic issues such as potholes, garbage overflow, damaged streetlights, water leakage, and drainage problems.</p>
                        <p>This Privacy Policy explains how we collect, use, store, and protect your personal information when you use our website and services.</p>
                    </Section>

                    <Section title="2. Information We Collect">
                        <p>We collect the following categories of information:</p>
                        <ul className="list-disc list-inside space-y-2 ml-2">
                            <li><strong>Account Information:</strong> Your name and email address when you sign in via Google or create an account.</li>
                            <li><strong>Profile Photo:</strong> Your Google profile photograph, used only for display within the platform.</li>
                            <li><strong>Location Data:</strong> Your GPS coordinates and the reverse-geocoded address when you report an issue. This is used to route your complaint to the correct mandal admin.</li>
                            <li><strong>Photos of Issues:</strong> Images you upload as evidence when filing a complaint. These are stored securely in Firebase Storage.</li>
                            <li><strong>Issue Descriptions:</strong> Text descriptions of civic problems you report.</li>
                            <li><strong>Help Center Messages:</strong> Your name, email, and questions submitted through the Help Center form.</li>
                        </ul>
                    </Section>

                    <Section title="3. How We Use Your Information">
                        <p>Your information is used exclusively to:</p>
                        <ul className="list-disc list-inside space-y-2 ml-2">
                            <li>Display your reported issues on the public dashboard</li>
                            <li>Route your complaint to the mandal-level government admin responsible for your area</li>
                            <li>Allow admins to update the status of complaints and post resolution photos</li>
                            <li>Allow you to track the status of your own complaints</li>
                            <li>Respond to your Help Center inquiries</li>
                            <li>Maintain platform statistics such as total issues, resolution rates, etc.</li>
                        </ul>
                        <p className="mt-2">We do <strong>not</strong> use your data for advertising, profiling, or any commercial purpose.</p>
                    </Section>

                    <Section title="4. Data Sharing">
                        <p>We share your data only in the following limited circumstances:</p>
                        <ul className="list-disc list-inside space-y-2 ml-2">
                            <li><strong>Mandal Admins:</strong> Your name, complaint description, photos, and location are shared with the designated government authority for your area so they can act on your report.</li>
                            <li><strong>Publicly on Dashboard:</strong> Reported issues (description, category, location, photos, status) are visible to all users on the public dashboard. Your email address is <em>never</em> publicly displayed.</li>
                            <li><strong>Firebase (Google):</strong> We use Firebase (by Google) for authentication, database storage, and file storage. Your data resides in Firebase's secure cloud infrastructure.</li>
                        </ul>
                        <p className="mt-2">We do <strong>not</strong> sell, rent, or share your personal data with any third-party commercial entities.</p>
                    </Section>

                    <Section title="5. Data Retention">
                        <ul className="list-disc list-inside space-y-2 ml-2">
                            <li><strong>Resolved Issues:</strong> Kept for 2 years for public accountability records, then archived.</li>
                            <li><strong>Pending / In-Progress Issues:</strong> Retained until resolved.</li>
                            <li><strong>Account Data:</strong> Retained as long as your account is active.</li>
                            <li><strong>Help Center Messages:</strong> Retained for 6 months after the query is resolved.</li>
                        </ul>
                    </Section>

                    <Section title="6. Your Rights">
                        <p>You have the right to:</p>
                        <ul className="list-disc list-inside space-y-2 ml-2">
                            <li><strong>Access your data:</strong> View all complaints filed under your account from the Dashboard.</li>
                            <li><strong>Delete your account:</strong> Contact us to delete your account and associated personal data.</li>
                            <li><strong>Correct your data:</strong> If your name or email is incorrect, you can update it via your Google account.</li>
                            <li><strong>Withdraw consent:</strong> You may stop using the platform at any time. Existing public complaints will be anonymised upon account deletion.</li>
                        </ul>
                    </Section>

                    <Section title="7. Cookies & Local Storage">
                        <p>We use Firebase Authentication's session tokens (stored in browser local storage) to keep you logged in. We do not use tracking cookies or third-party analytics cookies.</p>
                    </Section>

                    <Section title="8. Security">
                        <p>We use Firebase's industry-standard security infrastructure including encrypted data transmission (HTTPS), Firestore Security Rules to restrict data access, and Firebase Authentication for identity verification. Only authorised admins can update complaint statuses or access Help Center messages.</p>
                    </Section>

                    <Section title="9. Children's Privacy">
                        <p>Civic Connect is intended for citizens aged 13 and above. We do not knowingly collect data from children under 13. If you believe a child has created an account, please contact us and we will delete the data promptly.</p>
                    </Section>

                    <Section title="10. Changes to This Policy">
                        <p>We may update this Privacy Policy periodically. When we do, the "Last updated" date at the top will change. We encourage you to review this page periodically. Significant changes will be communicated via a notice on the platform.</p>
                    </Section>

                    <Section title="11. Contact Us">
                        <p>If you have questions about this Privacy Policy or your personal data, please contact us:</p>
                        <div className="mt-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <p><strong>Civic Connect Support</strong></p>
                            <p>Email: <a href="mailto:privacy@civicconnect.in" className="text-blue-600 hover:underline">privacy@civicconnect.in</a></p>
                            <p>Platform: <a href="https://civicconnect.in" className="text-blue-600 hover:underline">civicconnect.in</a></p>
                        </div>
                    </Section>
                </div>
            </div>
        </div>
    );
}
