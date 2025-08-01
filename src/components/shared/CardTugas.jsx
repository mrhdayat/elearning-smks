import { Link } from 'react-router-dom';
import { Clock, Book, Users, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CardTugas({ data, role }) {
    const deadline = new Date(data.deadline);
    const isLate = new Date() > deadline;
    const url = role === 'guru' ? `/guru/tugas/${data.id}` : `/siswa/tugas/${data.id}`;

    return (
        <motion.div
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            whileHover={{ scale: 1.02 }}
            className="bg-white rounded-lg shadow-md overflow-hidden"
        >
            <Link to={url} className="block p-5">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">{data.title}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-500 mt-2">
                            <span className="flex items-center gap-1.5"><Book size={14} /> {data.subjects.name}</span>
                            <span className="flex items-center gap-1.5"><Users size={14} /> {data.classes.name}</span>
                        </div>
                    </div>
                    <div
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${isLate ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}
                    >
                        {isLate ? 'Deadline Terlewat' : 'Aktif'}
                    </div>
                </div>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <Clock size={14} />
                        Deadline: {deadline.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                    </div>
                    <div className="flex items-center text-blue-600 font-semibold text-sm">
                        {role === 'guru' ? 'Lihat Pengumpulan' : 'Lihat Detail'}
                        <ChevronRight size={16} />
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}