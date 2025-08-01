import Header from '../components/landing/Header';
import HeroSection from '../components/landing/HeroSection';
import VisiMisi from '../components/landing/VisiMisi';
import FiturUnggulan from '../components/landing/FiturUnggulan';
import Footer from '../components/landing/Footer';

export default function LandingPage() {
    return (
        <div className="bg-white text-gray-800">
            <Header />
            <main>
                <HeroSection />
                <VisiMisi />
                <FiturUnggulan />
            </main>
            <Footer />
        </div>
    );
}