import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Camera, MapPin, Loader2, UploadCloud, X, AlertCircle, CheckCircle } from 'lucide-react';
import { db, storage } from '../firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { ComplaintService } from '../services/db';

export default function ReportIssue() {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [locationStatus, setLocationStatus] = useState('idle'); // idle, loading, success, error
    const [submitted, setSubmitted] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});

    const [formData, setFormData] = useState({
        category: '',
        description: '',
        latitude: null,
        longitude: null,
        address: ''
    });

    // Auth guard — redirect to login if not logged in
    useEffect(() => {
        if (!currentUser) {
            navigate('/login', { state: { from: '/report' } });
        }
    }, [currentUser, navigate]);

    const categories = [
        { id: 'pothole', label: 'Pothole', icon: '🕳️' },
        { id: 'garbage', label: 'Garbage Overflow', icon: '🗑️' },
        { id: 'streetlight', label: 'Streetlight Failure', icon: '💡' },
        { id: 'water', label: 'Water Leakage', icon: '💧' },
        { id: 'drainage', label: 'Drainage Issue', icon: '🚧' },
        { id: 'other', label: 'Other', icon: '❓' }
    ];

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
                setValidationErrors(prev => ({ ...prev, image: null }));
            };
            reader.readAsDataURL(file);
        }
    };

    // Reverse geocode lat/lng to a human-readable address using Nominatim
    const reverseGeocode = async (lat, lng) => {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1`,
                { headers: { 'Accept-Language': 'en' } }
            );
            const data = await response.json();
            if (data && data.display_name) {
                // Build a shorter, readable version
                const addr = data.address;
                const parts = [
                    addr.road || addr.pedestrian || addr.footway,
                    addr.suburb || addr.neighbourhood || addr.village,
                    addr.town || addr.city || addr.county,
                    addr.state
                ].filter(Boolean);
                return parts.join(', ') || data.display_name;
            }
            return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        } catch {
            return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        }
    };

    const getLocation = () => {
        setLocationStatus('loading');
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    const humanAddress = await reverseGeocode(latitude, longitude);
                    setFormData(prev => ({
                        ...prev,
                        latitude,
                        longitude,
                        address: humanAddress
                    }));
                    setLocationStatus('success');
                    setValidationErrors(prev => ({ ...prev, location: null }));
                },
                (error) => {
                    console.error('Error getting location: ', error);
                    setLocationStatus('error');
                },
                { enableHighAccuracy: true, timeout: 10000 }
            );
        } else {
            setLocationStatus('error');
        }
    };

    const validate = () => {
        const errors = {};
        if (!formData.category) errors.category = 'Please select a problem type.';
        if (!formData.description.trim()) errors.description = 'Please describe the issue.';
        if (!imagePreview) errors.image = 'Please upload at least one photo of the issue.';
        if (!formData.address) errors.location = 'Please share your current location.';
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);

        try {
            let imageUrl = null;

            // Upload image to Firebase Storage if provided
            if (imagePreview && imageFile) {
                const storageRef = ref(storage, `complaints/${Date.now()}_${imageFile.name}`);
                await uploadString(storageRef, imagePreview, 'data_url');
                imageUrl = await getDownloadURL(storageRef);
            }

            await ComplaintService.addComplaint({
                userId: currentUser.uid,
                userName: currentUser.displayName || 'Anonymous',
                userEmail: currentUser.email,
                category: formData.category,
                description: formData.description,
                latitude: formData.latitude,
                longitude: formData.longitude,
                address: formData.address,
                image: imageUrl,
            });

            setSubmitted(true);
        } catch (error) {
            console.error('Error submitting complaint:', error);
            alert('Failed to submit. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="max-w-3xl mx-auto py-20 px-4 text-center">
                <div className="bg-white rounded-2xl shadow-xl p-12">
                    <div className="flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mx-auto mb-6">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">Report Submitted!</h2>
                    <p className="text-gray-500 mb-8">
                        Your complaint has been sent to the relevant authorities. You can track its progress on the dashboard.
                    </p>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={() => navigate('/public-dashboard')}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition"
                        >
                            View Dashboard
                        </button>
                        <button
                            onClick={() => {
                                setSubmitted(false);
                                setFormData({ category: '', description: '', latitude: null, longitude: null, address: '' });
                                setImagePreview(null);
                                setImageFile(null);
                                setLocationStatus('idle');
                            }}
                            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition"
                        >
                            Report Another
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
                    <h1 className="text-2xl font-bold text-white flex items-center">
                        <span className="bg-white/20 p-2 rounded-lg mr-3">
                            <UploadCloud className="w-6 h-6 text-white" />
                        </span>
                        Report a Civic Issue
                    </h1>
                    <p className="text-blue-100 mt-2 text-sm ml-14">
                        All four fields below are required to submit a report.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8" noValidate>

                    {/* Category Selection */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                            Type of Problem <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => {
                                        setFormData({ ...formData, category: cat.id });
                                        setValidationErrors(prev => ({ ...prev, category: null }));
                                    }}
                                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${formData.category === cat.id
                                        ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-md'
                                        : validationErrors.category
                                            ? 'border-red-200 hover:border-blue-200 hover:bg-gray-50 text-gray-600'
                                            : 'border-gray-100 hover:border-blue-200 hover:bg-gray-50 text-gray-600'
                                        }`}
                                >
                                    <span className="text-2xl mb-2">{cat.icon}</span>
                                    <span className="text-sm font-medium">{cat.label}</span>
                                </button>
                            ))}
                        </div>
                        {validationErrors.category && (
                            <p className="mt-2 text-sm text-red-600 flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.category}
                            </p>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            id="description"
                            rows={4}
                            className={`block w-full rounded-xl border shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 text-sm p-4 bg-gray-50 transition ${validationErrors.description ? 'border-red-400' : 'border-gray-300'}`}
                            placeholder="Describe the issue in detail (e.g., location specifics, severity, how long it's been there)..."
                            value={formData.description}
                            onChange={(e) => {
                                setFormData({ ...formData, description: e.target.value });
                                if (e.target.value.trim()) setValidationErrors(prev => ({ ...prev, description: null }));
                            }}
                        />
                        {validationErrors.description && (
                            <p className="mt-2 text-sm text-red-600 flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.description}
                            </p>
                        )}
                    </div>

                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Photo Evidence <span className="text-red-500">*</span>
                        </label>
                        <div className={`mt-1 flex justify-center rounded-xl border-2 border-dashed px-6 py-10 hover:bg-gray-50 transition-colors relative ${validationErrors.image ? 'border-red-400 bg-red-50' : 'border-gray-300 hover:border-blue-400'}`}>
                            {imagePreview ? (
                                <div className="relative">
                                    <img src={imagePreview} alt="Preview" className="max-h-64 rounded-lg shadow-md" />
                                    <button
                                        type="button"
                                        onClick={() => { setImagePreview(null); setImageFile(null); }}
                                        className="absolute -top-3 -right-3 bg-red-500 text-white p-1 rounded-full shadow hover:bg-red-600"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <Camera className="mx-auto h-12 w-12 text-gray-300" />
                                    <div className="mt-4 flex text-sm leading-6 text-gray-600 justify-center">
                                        <label
                                            htmlFor="file-upload"
                                            className="relative cursor-pointer rounded-md bg-white font-semibold text-blue-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-600 hover:text-blue-500"
                                        >
                                            <span>Upload a photo</span>
                                            <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
                                        </label>
                                        <p className="pl-1">or drag and drop</p>
                                    </div>
                                    <p className="text-xs leading-5 text-gray-500 mt-1">PNG, JPG, GIF up to 10MB</p>
                                </div>
                            )}
                        </div>
                        {validationErrors.image && (
                            <p className="mt-2 text-sm text-red-600 flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.image}
                            </p>
                        )}
                    </div>

                    {/* Location */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Current Location <span className="text-red-500">*</span>
                        </label>
                        <div className="flex flex-col gap-3">
                            <button
                                type="button"
                                onClick={getLocation}
                                disabled={locationStatus === 'loading'}
                                className={`inline-flex items-center px-5 py-3 rounded-xl font-medium text-sm transition-all w-fit ${locationStatus === 'success'
                                    ? 'bg-green-100 text-green-700 border border-green-200'
                                    : validationErrors.location
                                        ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-transparent'
                                    }`}
                            >
                                {locationStatus === 'loading'
                                    ? <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                    : <MapPin className={`w-4 h-4 mr-2 ${locationStatus === 'success' ? 'text-green-600' : 'text-blue-600'}`} />
                                }
                                {locationStatus === 'loading' ? 'Detecting location...'
                                    : locationStatus === 'success' ? 'Location detected ✓'
                                        : 'Use Current Location'}
                            </button>

                            {formData.address && (
                                <div className="flex items-start gap-2 text-sm text-gray-700 bg-blue-50 px-4 py-3 rounded-xl border border-blue-100">
                                    <MapPin className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                    <span>{formData.address}</span>
                                </div>
                            )}
                        </div>
                        {locationStatus === 'error' && (
                            <p className="text-sm text-red-600 mt-2 flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5" /> Could not get location. Please enable location services and try again.
                            </p>
                        )}
                        {validationErrors.location && locationStatus !== 'error' && (
                            <p className="mt-2 text-sm text-red-600 flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5" /> {validationErrors.location}
                            </p>
                        )}
                    </div>

                    {/* Submit */}
                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/30"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                    Submitting Report...
                                </>
                            ) : (
                                <>
                                    <UploadCloud className="w-5 h-5 mr-2" />
                                    Submit Complaint
                                </>
                            )}
                        </button>
                        <p className="text-xs text-gray-400 text-center mt-3">
                            All 4 fields (type, description, photo, location) are required before submitting.
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}
