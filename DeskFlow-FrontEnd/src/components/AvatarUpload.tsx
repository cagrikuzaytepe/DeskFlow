import { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';

const API_URL = 'http://localhost:5125';

export function AvatarUpload() {
    const { user } = useAuth();
    const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file
        if (file.size > 5 * 1024 * 1024) {
            setError('File size must be less than 5MB');
            return;
        }

        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            setError('Only JPEG, PNG, GIF, and WebP images are allowed');
            return;
        }

        setError('');
        setIsUploading(true);

        try {
            const token = localStorage.getItem('deskflow_token');
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(`${API_URL}/api/avatar/upload`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to upload avatar');
            }

            const data = await response.json();
            setAvatarUrl(data.avatarUrl);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to upload avatar');
        } finally {
            setIsUploading(false);
        }
    };

    const handleDeleteAvatar = async () => {
        setIsUploading(true);
        setError('');

        try {
            const token = localStorage.getItem('deskflow_token');
            const response = await fetch(`${API_URL}/api/avatar`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to delete avatar');
            }

            setAvatarUrl(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete avatar');
        } finally {
            setIsUploading(false);
        }
    };

    const getInitials = () => {
        if (!user?.fullName) return '?';
        return user.fullName
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="flex items-center gap-6">
            {/* Avatar Preview */}
            <div className="relative">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
                    {avatarUrl ? (
                        <img
                            src={`${API_URL}${avatarUrl}`}
                            alt={user?.fullName || 'Avatar'}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-white text-2xl font-bold">
                            {getInitials()}
                        </div>
                    )}
                </div>

                {isUploading && (
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                        <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                )}
            </div>

            {/* Upload Controls */}
            <div className="flex flex-col gap-2">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    className="hidden"
                />

                <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                    {avatarUrl ? 'Change Photo' : 'Upload Photo'}
                </button>

                {avatarUrl && (
                    <button
                        onClick={handleDeleteAvatar}
                        disabled={isUploading}
                        className="px-4 py-2 text-red-600 hover:text-red-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    >
                        Remove Photo
                    </button>
                )}

                {error && (
                    <p className="text-red-500 text-xs">{error}</p>
                )}

                <p className="text-xs text-gray-400">Max 5MB. JPEG, PNG, GIF, or WebP.</p>
            </div>
        </div>
    );
}
