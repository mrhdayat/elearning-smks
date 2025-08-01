// @refresh reload
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext();

function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUserProfile = async (user) => {
        if (!user) {
            setProfile(null);
            return null;
        }
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();
            
            if (error) {
                // Jika profil tidak ditemukan, ini bisa jadi masalah.
                // Untuk sekarang, kita log error dan biarkan profil null.
                console.error("Error fetching profile:", error);
                setProfile(null);
                return null;
            }
            setProfile(data);
            return data;
        } catch (e) {
            console.error("Exception fetching profile:", e);
            setProfile(null);
            return null;
        }
    };

    useEffect(() => {
        const initializeSession = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                setUser(session?.user ?? null);
                if (session?.user) {
                    await fetchUserProfile(session.user);
                }
            } catch (e) {
                console.error("Error in session initialization:", e);
            } finally {
                // Pastikan loading selalu false setelah pengecekan awal selesai
                setLoading(false);
            }
        };

        initializeSession();

        const { data: authListener } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                setLoading(true);
                setUser(session?.user ?? null);
                if (session?.user) {
                    await fetchUserProfile(session.user);
                }
                setLoading(false);
            }
        );

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    const value = {
        user,
        profile,
        loading,
        signOut: () => supabase.auth.signOut(),
    };

    // Jangan render apapun sampai pengecekan awal selesai
    return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

function useAuth() {
    return useContext(AuthContext);
}

export { AuthProvider, useAuth };
export default AuthProvider;
