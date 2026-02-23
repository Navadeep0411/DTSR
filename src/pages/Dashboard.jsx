import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ComplaintService } from '../services/db';
import { MapPin, ThumbsUp, Filter, Search, CheckCircle, X, Camera, MessageSquare, Share2, TrendingUp, Users, Clock, AlertTriangle, Send, Shield } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default Leaflet marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

export default function Dashboard() {
    const [complaints, setComplaints] = useState([]);
    const [filter, setFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const { currentUser } = useAuth();
    const [activeTab, setActiveTab] = useState('list');

    // UI States
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [isResolving, setIsResolving] = useState(false);
    const [resolutionImage, setResolutionImage] = useState(null);
    const [commentText, setCommentText] = useState('');
    const [resolvingId, setResolvingId] = useState(null);

    // Track the ID of the open modal to allow updates to flow through
    // Track the ID of the open modal to allow updates to flow through
    // Removed activeComplaintId state to prevent double renders


    useEffect(() => {
        // Subscribe to real-time updates
        const unsubscribe = ComplaintService.subscribeToComplaints((data) => {
            setComplaints(data);

            // If we have a selected complaint open, keep it updated
            if (selectedComplaint?.id) {
                const updated = data.find(c => c.id === selectedComplaint.id);
                if (updated) setSelectedComplaint(updated);
            }
        });
        return () => unsubscribe();
    }, [selectedComplaint?.id]); // Depend on ID to re-bind if needed? Actually simpler to just filter in callback.


    // ---------- ACTIONS ----------

    const handleVote = async (e, id, currentVotes) => {
        e.stopPropagation();
        await ComplaintService.voteComplaint(id, currentVotes);
    };

    const handleResolveClick = (e, id) => {
        e.stopPropagation();
        setResolvingId(id);
        setResolutionImage(null);
    };

    const handleResolutionImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            // In a real app, upload to Firebase Storage here and get URL
            // For now, using Base64 for Firestore (make sure images are small)
            reader.onloadend = () => setResolutionImage(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const submitResolution = async () => {
        if (!resolutionImage) return;
        setIsResolving(true);
        try {
            await ComplaintService.resolveComplaint(resolvingId, resolutionImage, currentUser.displayName || 'Admin');
            setIsResolving(false);
            setResolvingId(null);
        } catch (error) {
            console.error("Failed to resolve", error);
            setIsResolving(false);
        }
    };

    const handlePostComment = async () => {
        if (!commentText.trim() || !selectedComplaint) return;

        const newComment = {
            id: Date.now().toString(),
            user: currentUser?.displayName || 'Anonymous',
            text: commentText,
            timestamp: new Date().toISOString()
        };

        await ComplaintService.addComment(selectedComplaint.id, newComment);
        setCommentText('');
    };

    const handleShare = () => {
        const text = `Check out this civic issue: ${selectedComplaint.description} at ${selectedComplaint.address}`;
        navigator.clipboard.writeText(text);
        alert("Issue details copied to clipboard!");
    };


    // ---------- HELPERS ----------

    const statusColors = {
        'pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
        'in-progress': 'bg-blue-100 text-blue-800 border-blue-200',
        'resolved': 'bg-green-100 text-green-800 border-green-200'
    };

    const categoryIcons = {
        'pothole': '🕳️',
        'garbage': '🗑️',
        'streetlight': '💡',
        'water': '💧',
        'drainage': '🚧',
        'other': '❓'
    };

    const isAdmin = currentUser?.role === 'admin';
    const adminLevel = currentUser?.adminLevel || 'N/A';
    const adminJurisdiction = currentUser?.jurisdiction || 'N/A';

    const analytics = {
        total: complaints.length,
        resolved: complaints.filter(c => c.status === 'resolved').length,
        pending: complaints.filter(c => c.status === 'pending').length,
        avgTime: '2.4 Days'
    };

    // Filter Logic with Admin Hierarchy
    const filteredComplaints = complaints.filter(c => {
        const matchesStatus = filter === 'all' || c.status === filter;
        const matchesSearch = c.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.address?.toLowerCase().includes(searchQuery.toLowerCase());

        let matchesJurisdiction = true;

        // ADMIN JURISDICTION FILTERING
        // If I am an Admin, do I only see MY area? 
        // NOTE: Usually Admins want to see everything, but prioritize their area. 
        // For strict hierarchy as requested:
        if (isAdmin && filter === 'jurisdiction') {
            if (adminLevel === 'area') {
                matchesJurisdiction = c.address.includes(adminJurisdiction);
            } else if (adminLevel === 'city') {
                // Assuming address contains city name or logic
                matchesJurisdiction = true; // Placeholder for City logic
            }
        }

        return matchesStatus && matchesSearch && matchesJurisdiction;
    });

    const mapCenter = filteredComplaints.length > 0 && filteredComplaints[0].latitude
        ? [filteredComplaints[0].latitude, filteredComplaints[0].longitude]
        : [12.9716, 77.5946];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">

            {/* ADMIN WELCOME & ANALYTICS */}
            {isAdmin && (
                <div className="mb-8 animate-in fade-in slide-in-from-top-4">
                    <div className="bg-gradient-to-r from-blue-800 to-blue-900 rounded-xl p-6 text-white shadow-lg mb-6 flex justify-between items-center">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <Shield className="w-5 h-5 text-yellow-400" />
                                <span className="font-bold text-yellow-400 uppercase tracking-wider text-xs">Admin Dashboard</span>
                            </div>
                            <h2 className="text-2xl font-bold">Welcome, {currentUser.displayName}</h2>
                            <p className="text-blue-200 text-sm mt-1">
                                Role: <span className="capitalize text-white font-semibold">{adminLevel} Admin</span> •
                                Jurisdiction: <span className="text-white font-semibold">{adminJurisdiction}</span>
                            </p>
                        </div>
                        <div className="hidden md:block text-right">
                            <p className="text-sm text-blue-300">System Status</p>
                            <div className="flex items-center gap-2 text-green-400 font-bold">
                                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                                Online
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-blue-100 shadow-sm flex items-center">
                            <div className="p-3 bg-blue-50 rounded-lg mr-4"><AlertTriangle className="w-6 h-6 text-blue-600" /></div>
                            <div><p className="text-sm text-gray-500 font-medium">Total Issues</p><p className="text-2xl font-bold text-gray-900">{analytics.total}</p></div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-green-100 shadow-sm flex items-center">
                            <div className="p-3 bg-green-50 rounded-lg mr-4"><CheckCircle className="w-6 h-6 text-green-600" /></div>
                            <div><p className="text-sm text-gray-500 font-medium">Resolved</p><p className="text-2xl font-bold text-gray-900">{analytics.resolved}</p></div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-yellow-100 shadow-sm flex items-center">
                            <div className="p-3 bg-yellow-50 rounded-lg mr-4"><Clock className="w-6 h-6 text-yellow-600" /></div>
                            <div><p className="text-sm text-gray-500 font-medium">Pending</p><p className="text-2xl font-bold text-gray-900">{analytics.pending}</p></div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-sm flex items-center">
                            <div className="p-3 bg-purple-50 rounded-lg mr-4"><TrendingUp className="w-6 h-6 text-purple-600" /></div>
                            <div><p className="text-sm text-gray-500 font-medium">Avg. Time</p><p className="text-2xl font-bold text-gray-900">{analytics.avgTime}</p></div>
                        </div>
                    </div>
                </div>
            )}

            {/* HEADER & CONTROLS */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Community Issues</h1>
                    <p className="mt-1 text-gray-500">View, discuss, and track civic problems</p>
                </div>

                <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                    <div className="relative flex-grow md:flex-grow-0 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <select
                            className="w-full pl-9 pr-8 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-blue-500 focus:border-blue-500 appearance-none"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            {isAdmin && <option value="jurisdiction">My Jurisdiction</option>}
                        </select>
                    </div>
                    <div className="flex bg-gray-100 p-1 rounded-lg self-start md:self-auto">
                        <button onClick={() => setActiveTab('list')} className={`flex-1 md:flex-none px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>List</button>
                        <button onClick={() => setActiveTab('map')} className={`flex-1 md:flex-none px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'map' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Map</button>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT AREA */}
            {activeTab === 'list' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredComplaints.map((complaint) => (
                        <div
                            key={complaint.id}
                            onClick={() => setSelectedComplaint(complaint)}
                            className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden flex flex-col h-full cursor-pointer group"
                        >
                            <div className="relative h-48 overflow-hidden bg-gray-100">
                                {complaint.image && (
                                    <img src={complaint.image} alt={complaint.category} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                )}
                                <div className="absolute top-3 left-3">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${statusColors[complaint.status]}`}>
                                        {complaint.status.replace('-', ' ').toUpperCase()}
                                    </span>
                                </div>
                            </div>
                            <div className="p-5 flex-grow flex flex-col">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="flex items-center text-sm font-medium text-gray-500">
                                        <span className="text-lg mr-1.5">{categoryIcons[complaint.category]}</span>
                                        {complaint.category.charAt(0).toUpperCase() + complaint.category.slice(1)}
                                    </span>
                                    <span className="text-xs text-gray-400">
                                        {complaint.createdAt ? new Date(complaint.createdAt).toLocaleDateString() : 'Recent'}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1">{complaint.description}</h3>
                                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{complaint.description}</p>
                                <div className="flex items-center text-sm text-gray-500 mb-4 mt-auto">
                                    <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                                    <span className="truncate">{complaint.address || 'Location unavailable'}</span>
                                </div>
                                <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
                                    <button onClick={(e) => handleVote(e, complaint.id, complaint.votes)} className="flex items-center space-x-1.5 text-gray-500 hover:text-blue-600 transition-colors">
                                        <ThumbsUp className={`w-4 h-4 ${complaint.votes > 0 ? 'text-blue-600 fill-blue-50' : ''}`} />
                                        <span className="font-medium">{complaint.votes || 0}</span>
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center text-gray-400 text-xs">
                                            <MessageSquare className="w-3.5 h-3.5 mr-1" />
                                            {complaint.comments?.length || 0}
                                        </div>
                                        {isAdmin && (complaint.status === 'pending' || complaint.status === 'in-progress') && (
                                            <button onClick={(e) => handleResolveClick(e, complaint.id)} className="text-xs bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700 transition">Resolve</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {filteredComplaints.length === 0 && (
                        <div className="col-span-full py-20 text-center text-gray-500">No issues found.</div>
                    )}
                </div>
            ) : (
                <div className="bg-gray-100 rounded-xl h-[600px] overflow-hidden border border-gray-200 relative z-0">
                    <MapContainer center={mapCenter} zoom={13} scrollWheelZoom={true} style={{ height: "100%", width: "100%" }}>
                        <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        {filteredComplaints.map(complaint => (
                            complaint.latitude && (
                                <Marker key={complaint.id} position={[complaint.latitude, complaint.longitude]} eventHandlers={{ click: () => setSelectedComplaint(complaint) }}>

                                </Marker>
                            )
                        ))}
                    </MapContainer>
                </div>
            )}

            {/* DETAILS MODAL */}
            {selectedComplaint && (
                <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row">

                        {/* LEFT: VISUALS */}
                        <div className="md:w-5/12 bg-gray-900 flex flex-col">
                            <div className="flex-1 relative bg-black">
                                <img src={selectedComplaint.image} className="w-full h-full object-cover opacity-90" alt="Issue" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-6">
                                    <div>
                                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${statusColors[selectedComplaint.status]}`}>
                                            {selectedComplaint.status.toUpperCase()}
                                        </span>
                                        <h2 className="text-white text-2xl font-bold leading-tight">{selectedComplaint.category.charAt(0).toUpperCase() + selectedComplaint.category.slice(1)} Issue</h2>
                                    </div>
                                </div>
                            </div>
                            {selectedComplaint.status === 'resolved' && selectedComplaint.resolvedImage && (
                                <div className="flex-1 relative border-t border-gray-700">
                                    <img src={selectedComplaint.resolvedImage} className="w-full h-full object-cover" alt="Resolved" />
                                    <div className="absolute top-4 left-4 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded shadow">RESOLVED PROOF</div>
                                </div>
                            )}
                        </div>

                        {/* RIGHT: INFO & INTERACTION */}
                        <div className="md:w-7/12 flex flex-col bg-white">
                            <div className="flex items-center justify-between p-6 border-b border-gray-100">
                                <div className="flex items-center text-gray-500 text-sm">
                                    <MapPin className="w-4 h-4 mr-1" />
                                    {selectedComplaint.address}
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={handleShare} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition"><Share2 className="w-5 h-5" /></button>
                                    <button onClick={() => setSelectedComplaint(null)} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition"><X className="w-5 h-5" /></button>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-8">

                                <div className="prose prose-sm max-w-none text-gray-600">
                                    <p className="text-lg">{selectedComplaint.description}</p>
                                </div>

                                {/* TIMELINE */}
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center"><Clock className="w-4 h-4 mr-2" /> Timeline</h4>
                                    <div className="border-l-2 border-gray-100 ml-2 space-y-6">
                                        {selectedComplaint.history?.map((event, idx) => (
                                            <div key={idx} className="relative pl-6">
                                                <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white"></div>
                                                <p className="text-sm font-medium text-gray-900">{event.status.toUpperCase().replace('-', ' ')}</p>
                                                <p className="text-xs text-gray-500">{new Date(event.timestamp).toLocaleString()}</p>
                                                {event.note && <p className="text-sm text-gray-600 mt-1">{event.note}</p>}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* OPINION / COMMENTS */}
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center"><MessageSquare className="w-4 h-4 mr-2" /> Discussion</h4>
                                    <div className="space-y-4 mb-4">
                                        {selectedComplaint.comments?.length > 0 ? selectedComplaint.comments.map(comment => (
                                            <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                                                <div className="flex justify-between items-baseline mb-1">
                                                    <span className="font-semibold text-sm text-gray-900">{comment.user}</span>
                                                    <span className="text-xs text-gray-400">{new Date(comment.timestamp).toLocaleDateString()}</span>
                                                </div>
                                                <p className="text-sm text-gray-700">{comment.text}</p>
                                            </div>
                                        )) : <p className="text-sm text-gray-400 italic">No comments yet. Be the first!</p>}
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="Write a comment..."
                                            className="flex-1 border-gray-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                                            value={commentText}
                                            onChange={(e) => setCommentText(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handlePostComment()}
                                        />
                                        <button onClick={handlePostComment} className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700"><Send className="w-4 h-4" /></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* RESOLUTION MODAL (Admin Only Interstitial) */}
            {resolvingId && (
                <div className="fixed inset-0 bg-black/50 z-[110] flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                        <div className="flex justify-between mb-4">
                            <h3 className="font-bold text-lg">Resolve Complaint</h3>
                            <button onClick={() => setResolvingId(null)}><X className="text-gray-400" /></button>
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-2">Upload Proof of Resolution</label>
                            <input type="file" onChange={handleResolutionImageChange} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                        </div>
                        {resolutionImage && <img src={resolutionImage} className="w-full h-32 object-cover rounded-lg mb-4" />}
                        <button onClick={submitResolution} disabled={!resolutionImage || isResolving} className="w-full bg-green-600 text-white font-bold py-2 rounded-lg disabled:opacity-50">
                            {isResolving ? 'Resolving...' : 'Confirm Resolution'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
