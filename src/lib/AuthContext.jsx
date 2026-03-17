import React, { createContext, useContext } from 'react';
import { useUser, useClerk } from '@clerk/clerk-react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const { user: clerkUser, isLoaded, isSignedIn } = useUser();
    const { signOut, openSignIn } = useClerk();

    const user = clerkUser ? {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress,
        name: clerkUser.fullName || clerkUser.firstName || 'Donor',
        avatar: clerkUser.imageUrl,
        role: clerkUser.publicMetadata?.role || 'user',
    } : null;

    const isLoadingAuth = !isLoaded;
    const isLoadingPublicSettings = false;
    const isAuthenticated = !!isSignedIn;
    const authError = null;

    const logout = () => {
        signOut({ redirectUrl: '/' });
    };

    const navigateToLogin = () => {
        openSignIn({ redirectUrl: window.location.href });
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated,
            isLoadingAuth,
            isLoadingPublicSettings,
            authError,
            appPublicSettings: null,
            logout,
            navigateToLogin,
            checkAppState: () => {},
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
