import { Eye, Target, Zap } from 'lucide-react';

const nilai = [
    { icon: <Eye className="w-10 h-10 text-blue-500" />, title: "Berwawasan Luas", desc: "Membuka cakrawala ilmu pengetahuan global dengan landasan iman yang kokoh." },
    { icon: <Target className="w-10 h-10 text-green-500" />, title: "Berakhlak Mulia", desc: "Menanamkan karakter Islami, jujur, amanah, dan bertanggung jawab dalam setiap tindakan." },
    { icon: <Zap className="w-10 h-10 text-yellow-500" />, title: "Berbasis Teknologi", desc: "Menguasai teknologi terkini sebagai alat untuk berkarya dan berdakwah di era digital." }
];

export default function VisiMisi() {
    return (
        <section id="visimisi" className="py-20">
            <div className="container mx-auto px-6">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold">Visi & Nilai-Nilai Kemuhammadiyahan</h2>
                    <p className="text-gray-600 mt-2">Landasan kami dalam mendidik dan mencerdaskan bangsa.</p>
                </div>
                <div className="grid md:grid-cols-3 gap-10">
                    {nilai.map((item, index) => (
                        <div key={index} className="text-center p-6 bg-gray-50 rounded-lg">
                            <div className="flex justify-center mb-4">{item.icon}</div>
                            <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                            <p className="text-gray-600">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}