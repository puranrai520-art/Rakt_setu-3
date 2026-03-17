import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import RealtimeAlertListener from '../emergency/RealtimeAlertListener';

export default function Layout() {
    return (
        <div className="min-h-screen bg-background font-body">
            <Navbar />
            <RealtimeAlertListener />
            <main className="pt-16">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}