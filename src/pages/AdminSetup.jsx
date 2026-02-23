import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserService } from '../services/db';
import { Shield, Check } from 'lucide-react';

export default function AdminSetup() {
    const { currentUser } = useAuth();
    const [status, setStatus] = useState('');

    const handleUpgrade = async (level, area) => {
        if (!currentUser) return;
        setStatus('Processing...');
        try {
            await UserService.upgradeUserRole(currentUser.uid, 'admin', { level, area });
            setStatus(`Success! You are now a ${level} admin for ${area}. Please refersh the page.`);
        } catch (error) {
            console.error(error);
            setStatus('Error updating role.');
        }
    };

    if (!currentUser) return <div className="p-10">Please login first.</div>;

    return (
        <div className="max-w-2xl mx-auto py-20 px-6">
            <h1 className="text-3xl font-bold mb-8 flex items-center">
                <Shield className="w-8 h-8 mr-3 text-blue-600" />
                Admin Role Setup
            </h1>

            <p className="bg-yellow-50 text-yellow-800 p-4 rounded-lg mb-8 border border-yellow-200">
                ⚠️ <strong>Development Mode Only</strong>: Use this page to assign Admin roles to your own account for testing purposes.
            </p>

            <div className="space-y-4">
                <div className="border p-6 rounded-xl bg-white shadow-sm hover:shadow-md transition">
                    <h3 className="font-bold text-lg mb-2">Area Admin</h3>
                    <p className="text-gray-500 text-sm mb-4">Manages a specific sector or neighborhood.</p>
                    <button
                        onClick={() => handleUpgrade('area', 'Sector 4')}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                    >
                        Become Area Admin (Sector 4)
                    </button>
                </div>

                <div className="border p-6 rounded-xl bg-white shadow-sm hover:shadow-md transition">
                    <h3 className="font-bold text-lg mb-2">City Admin</h3>
                    <p className="text-gray-500 text-sm mb-4">Oversees all issues within the city limits.</p>
                    <button
                        onClick={() => handleUpgrade('city', 'Bangalore')}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700"
                    >
                        Become City Admin (Bangalore)
                    </button>
                </div>

                <div className="border p-6 rounded-xl bg-white shadow-sm hover:shadow-md transition">
                    <h3 className="font-bold text-lg mb-2">State Admin</h3>
                    <p className="text-gray-500 text-sm mb-4">Highest level control over the entire state.</p>
                    <button
                        onClick={() => handleUpgrade('state', 'Karnataka')}
                        className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700"
                    >
                        Become State Admin (Karnataka)
                    </button>
                </div>
            </div>

            {status && (
                <div className="mt-8 p-4 bg-green-50 text-green-700 rounded-lg flex items-center font-medium">
                    <Check className="w-5 h-5 mr-2" /> {status}
                </div>
            )}
        </div>
    );
}
