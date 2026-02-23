import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, MapPin, Award, Star, Zap, Shield } from 'lucide-react';

export default function Profile() {
    const { currentUser } = useAuth();
    // Stats calculation moved to useMemo below

    const stats = useMemo(() => {
        if (!currentUser) return { reports: 0, votesReceived: 0, resolved: 0, score: 0 };

        const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
        // Filter by user (using name for mock simplicity, ideally userId)
        const userComplaints = complaints.filter(c => c.userName === currentUser.displayName || c.userId === currentUser.uid);

        const reports = userComplaints.length;
        const votesReceived = userComplaints.reduce((acc, curr) => acc + (curr.votes || 0), 0);
        const resolved = userComplaints.filter(c => c.status === 'resolved').length;

        // Gamification Formula
        const score = (reports * 10) + (votesReceived * 5) + (resolved * 20);

        return { reports, votesReceived, resolved, score };
    }, [currentUser]);

    const getBadge = (score) => {
        if (score > 500) return { label: 'Platinum Guardian', color: 'bg-indigo-100 text-indigo-700', icon: <Shield className="w-5 h-5" /> };
        if (score > 200) return { label: 'Gold Citizen', color: 'bg-yellow-100 text-yellow-700', icon: <Award className="w-5 h-5" /> };
        if (score > 50) return { label: 'Silver Contributor', color: 'bg-gray-200 text-gray-700', icon: <Star className="w-5 h-5" /> };
        return { label: 'Rookie Scout', color: 'bg-blue-50 text-blue-700', icon: <Zap className="w-5 h-5" /> };
    };

    const badge = getBadge(stats.score);

    if (!currentUser) return <div className="p-8 text-center">Please log in to view profile.</div>;

    return (
        <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700"></div>
                <div className="px-8 pb-8">
                    <div className="relative flex justify-between items-end -mt-12 mb-6">
                        <div className="bg-white p-1.5 rounded-full shadow-md">
                            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center text-3xl font-bold text-blue-600 border border-blue-100">
                                {currentUser.displayName?.[0] || 'U'}
                            </div>
                        </div>
                        <div className={`flex items-center px-4 py-2 rounded-full font-bold shadow-sm ${badge.color}`}>
                            {badge.icon}
                            <span className="ml-2">{badge.label}</span>
                        </div>
                    </div>

                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">{currentUser.displayName}</h1>
                            <p className="text-gray-500">{currentUser.email}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Impact Score</p>
                            <p className="text-3xl font-black text-blue-600">{stats.score}</p>
                        </div>
                    </div>

                    <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-3 gap-2 col-span-1 md:col-span-2">
                            <div className="bg-blue-50 p-4 rounded-xl text-center border border-blue-100">
                                <div className="text-2xl font-bold text-blue-700">{stats.reports}</div>
                                <div className="text-xs font-semibold text-blue-600 uppercase">Issues Reported</div>
                            </div>
                            <div className="bg-purple-50 p-4 rounded-xl text-center border border-purple-100">
                                <div className="text-2xl font-bold text-purple-700">{stats.votesReceived}</div>
                                <div className="text-xs font-semibold text-purple-600 uppercase">Votes Earned</div>
                            </div>
                            <div className="bg-green-50 p-4 rounded-xl text-center border border-green-100">
                                <div className="text-2xl font-bold text-green-700">{stats.resolved}</div>
                                <div className="text-xs font-semibold text-green-600 uppercase">Impact Resolved</div>
                            </div>
                        </div>

                        <div className="col-span-1 md:col-span-2 p-6 bg-gray-50 rounded-xl border border-gray-100">
                            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                                <Award className="w-4 h-4 mr-2 text-yellow-500" /> Achievements
                            </h3>
                            <div className="flex gap-4 overflow-x-auto pb-2">
                                {/* Mock Achievements */}
                                <div className={`flex-shrink-0 w-20 text-center ${stats.score > 0 ? 'opacity-100' : 'opacity-40 grayscale'}`}>
                                    <div className="w-12 h-12 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-2">🚀</div>
                                    <p className="text-xs font-medium">First Report</p>
                                </div>
                                <div className={`flex-shrink-0 w-20 text-center ${stats.votesReceived > 10 ? 'opacity-100' : 'opacity-40 grayscale'}`}>
                                    <div className="w-12 h-12 mx-auto bg-purple-100 rounded-full flex items-center justify-center mb-2">❤️</div>
                                    <p className="text-xs font-medium">Community Loved</p>
                                </div>
                                <div className={`flex-shrink-0 w-20 text-center ${stats.resolved > 0 ? 'opacity-100' : 'opacity-40 grayscale'}`}>
                                    <div className="w-12 h-12 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-2">✅</div>
                                    <p className="text-xs font-medium">Problem Solver</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
