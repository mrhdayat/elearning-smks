export default function Footer() {
    return (
        <footer className="bg-gray-800 text-gray-300 py-12">
            <div className="container mx-auto px-6 text-center">
                <p className="font-bold text-lg">SMKS Muhammadiyah Satui</p>
                <p className="text-sm mt-2">Jl. Provinsi KM 163, Desa Sungai Danau, Kec. Satui, Kab. Tanah Bumbu, Kalimantan Selatan</p>
                <div className="mt-4">
                    <p>&copy; {new Date().getFullYear()} SMKS Muhammadiyah Satui. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}