import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/api/services/auth.service';
import { useAuthStore } from '@/store/authStore';
import { User as UserType } from '@/types';
import { 
  User as UserIcon, 
  Mail, 
  Shield, 
  Building2, 
  Key, 
  Save, 
  Loader2, 
  AlertCircle 
} from 'lucide-react';
import toast from 'react-hot-toast';


const Profile = () => {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();
  console.log("User", user)

  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Use profile from backend if available, otherwise fallback to authStore user


  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: authService.getProfile,
    // Prevent react-query from clearing data on error
    retry: false,
    refetchOnWindowFocus: false,
  });

  // Defensive: If profile is null/undefined, always fallback to user
  let displayUser = user;
  if (profile && typeof profile === 'object' && profile.firstName) {
    displayUser = profile;
  }

  // Restore passwordData and setPasswordData state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: ''
  });

  useEffect(() => {
    if (displayUser) {
      setFormData({
        firstName: displayUser.firstName || '',
        lastName: displayUser.lastName || '',
        email: displayUser.email || '',
        username: displayUser.username || ''
      });
    }
  }, [displayUser]);

  const updateProfileMutation = useMutation({
    mutationFn: (data: Partial<UserType>) => authService.updateProfile(data),
    onSuccess: (response) => {
      // If backend returns { user, message }, extract user
      let updatedUser = response;
      if (response && typeof response === 'object' && 'user' in response) {
        updatedUser = response.user as UserType;
      }
      console.log("Updated user", updatedUser)

      // Defensive: merge with previous user if backend returns null/incomplete
      let safeUser = updatedUser;
      if (!updatedUser || !updatedUser.firstName) {
        // fallback to previous user, ensure all required fields are present
        safeUser = {
          _id: user?._id || '',
          firstName: formData.firstName || user?.firstName || '',
          lastName: formData.lastName || user?.lastName || '',
          email: formData.email || user?.email || '',
          username: formData.username || user?.username || '',
          role: user?.role || 'Student',
          divisions: user?.divisions || [],
          status: user?.status || 'Active',
          createdAt: user?.createdAt || '',
          updatedAt: user?.updatedAt || '',
        };
      }
      queryClient.setQueryData(['profile'], safeUser);
      setUser(safeUser);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update profile');
    }

  });

  const changePasswordMutation = useMutation({
    mutationFn: () => authService.changePassword(passwordData.currentPassword, passwordData.newPassword),
    onSuccess: () => {
      setIsChangingPassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to change password');
    }
  });

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    changePasswordMutation.mutate();
  };



  if (isLoading && !displayUser) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-700 dark:text-gray-300" />
      </div>
    );
  }

  if (!displayUser) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">No user data found</h3>
        <p className="text-gray-600 dark:text-gray-400">Please log in again or contact support.</p>
      </div>
    );
  }
  console.log("Display user", displayUser)
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage your personal information and security</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile Card (No image, just info) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card text-center p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
              {displayUser.firstName} {displayUser.lastName}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-4">@{displayUser.username}</p>
            <div className="mt-2 border-t border-gray-200 dark:border-gray-700 pt-6 space-y-4">
              <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                <Mail className="w-4 h-4" />
                <span className="truncate">{displayUser.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                <Shield className="w-4 h-4" />
                <span>{displayUser.role}</span>
              </div>
              {displayUser.divisions && displayUser.divisions.length > 0 && (
                <div className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300">
                  <Building2 className="w-4 h-4 mt-0.5" />
                  <div className="text-left flex flex-wrap gap-1">
                    {displayUser.divisions.map((div: string) => (
                      <span key={div} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-md text-xs">{div}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-gray-500" />
                Personal Information
              </h3>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                {isEditing ? 'Cancel' : 'Edit'}
              </button>
            </div>

            {/* Show plain text when not editing, otherwise show input fields */}
            {isEditing ? (
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">First Name</label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Last Name</label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Username</label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Email Address</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="input"
                      required
                    />
                  </div>
                </div>
                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    className="btn-primary flex items-center gap-2"
                  >
                    {updateProfileMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">First Name</label>
                  <div className="py-2 px-3 bg-gray-50 dark:bg-gray-800 rounded text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">
                    {displayUser.firstName || <span className="text-gray-400">-</span>}
                  </div>
                </div>
                <div>
                  <label className="label">Last Name</label>
                  <div className="py-2 px-3 bg-gray-50 dark:bg-gray-800 rounded text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">
                    {displayUser.lastName || <span className="text-gray-400">-</span>}
                  </div>
                </div>
                <div>
                  <label className="label">Username</label>
                  <div className="py-2 px-3 bg-gray-50 dark:bg-gray-800 rounded text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">
                    {displayUser.username || <span className="text-gray-400">-</span>}
                  </div>
                </div>
                <div>
                  <label className="label">Email Address</label>
                  <div className="py-2 px-3 bg-gray-50 dark:bg-gray-800 rounded text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">
                    {displayUser.email || <span className="text-gray-400">-</span>}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Security */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Key className="w-5 h-5 text-gray-500" />
                Security
              </h3>
              <button
                type="button"
                onClick={() => setIsChangingPassword(!isChangingPassword)}
                className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                {isChangingPassword ? 'Cancel' : 'Change Password'}
              </button>
            </div>

            {isChangingPassword ? (
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="label">Current Password</label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="label">New Password</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    className="input"
                    required
                    minLength={6}
                  />
                </div>
                <div>
                  <label className="label">Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    className="input"
                    required
                    minLength={6}
                  />
                </div>
                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={changePasswordMutation.isPending}
                    className="btn-primary flex items-center gap-2"
                  >
                    {changePasswordMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Update Password
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Password</p>
                  <p className="text-gray-500 dark:text-gray-400">It's a good idea to use a strong password that you're not using elsewhere</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
