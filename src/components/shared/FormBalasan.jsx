import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthProvider';
import { Send } from 'lucide-react';

export default function FormBalasan({ discussionId }) {
    const { user } = useAuth();
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim() || !user) return;

        setIsSubmitting(true);
        const { error } = await supabase.from('discussion_replies').insert({
            discussion_id: discussionId,
            user_id: user.id,
            content: content
        });

        if (error) {
            alert("Gagal mengirim balasan: " + error.message);
        } else {
            setContent(''); // Kosongkan form setelah berhasil
        }
        setIsSubmitting(false);
    };

    return (
        <div className="sticky bottom-0 bg-gray-100 p-4 mt-6">
            <form onSubmit={handleSubmit} className="flex items-center gap-4">
                <input
                    type="text"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Tulis balasan Anda..."
                    className="w-full p-3 border rounded-full focus:ring-blue-500 focus:border-blue-500"
                    disabled={isSubmitting}
                />
                <button
                    type="submit"
                    className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 disabled:bg-blue-300"
                    disabled={isSubmitting}
                >
                    <Send size={24} />
                </button>
            </form>
        </div>
    );
}