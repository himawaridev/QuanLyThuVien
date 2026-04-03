import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";
import VerificationBanner from "@/components/VerificationBanner";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>
                <AuthProvider>
                    <Toaster position="top-center" reverseOrder={false} />
                    <VerificationBanner />
                    <Navbar />
                    <main className="min-h-screen bg-gray-50 text-black">{children}</main>
                </AuthProvider>
            </body>
        </html>
    );
}
