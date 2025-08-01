import { BookOpen, ClipboardCheck, MessageCircle } from 'lucide-react';

const fitur = [
    { icon: <BookOpen className="w-8 h-8 text-white" />, title: "Materi Digital", desc: "Akses materi pelajaran kapan saja dan di mana saja, langsung dari genggaman Anda." },
    { icon: <ClipboardCheck className="w-8 h-8 text-white" />, title: "Ujian & Tugas Online", desc: "Kumpulkan tugas dan ikuti ujian dengan mudah melalui sistem yang terintegrasi." },
    { icon: <MessageCircle className="w-8 h-8 text-white" />, title: "Diskusi Interaktif", desc: "Bertanya dan berdiskusi langsung dengan guru dan teman sekelas melalui forum real-time." }
];

export default function FiturUnggulan() {
    return (
        <section id="fitur" className="bg-gray-900 text-white py-20">
            <div className="container mx-auto px-6">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold">Platform E-Learning Modern</h2>
                    <p className="text-gray-400 mt-2">Dirancang untuk pengalaman belajar yang efektif dan menyenangkan.</p>
                </div>
                <div className="grid md:grid-cols-3 gap-8">
                    {fitur.map((item, index) => (
                        <div key={index} className="flex items-start gap-4">
                            <div className="bg-blue-600 p-4 rounded-full">
                                {item.icon}
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold">{item.title}</h3>
                                <p className="text-gray-400 mt-1">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}