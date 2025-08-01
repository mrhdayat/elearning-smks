import { motion } from 'framer-motion';

export default function StatCard({ icon, title, value, color }) {
    const cardVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div 
            variants={cardVariants}
            className={`bg-white p-6 rounded-xl shadow-lg border-l-4 ${color}`}
        >
            <div className="flex items-center">
                <div className="mr-4">{icon}</div>
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="text-3xl font-bold text-gray-800">{value}</p>
                </div>
            </div>
        </motion.div>
    );
}