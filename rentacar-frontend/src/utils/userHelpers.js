/**
 * Retrieves the user's uploaded avatar or generates an initial-based fallback avatar.
 */
export const getAccountAvatar = (user) => {
  if (!user) {
    return 'https://ui-avatars.com/api/?name=User&background=121215&color=ffffff&bold=true';
  }

  // 1. Check if user has uploaded an image stored locally for their account ID/Email
  const userKey = `profile_avatar_${user.id || user.email}`;
  const localImage = localStorage.getItem(userKey);
  if (localImage) {
    return localImage;
  }

  // 2. Check if user object has an image property from DB
  if (user.profilePictureUrl || user.avatarUrl) {
    return user.profilePictureUrl || user.avatarUrl;
  }

  // 3. Fallback: Generate dynamic initials avatar
  const name = user.fullName 
    || `${user.firstName || ''} ${user.lastName || ''}`.trim() 
    || user.email 
    || 'User';

  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=FF5A00&color=ffffff&bold=true&length=2`;
};