"use client";
import HeroSlider from "@/components/home/HeroSlider";
import PromoBanner from "@/components/home/PromoBanner";
import RepoSection from "@/components/repo/RepoSection"; // ✅ Import component vừa tách

export default function HomePage() {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-20">
            <HeroSlider />

            <main className="max-w-7xl mx-auto px-4">
                <RepoSection />
                <div style={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
                    Advertisement
                </div>
                <PromoBanner />
            </main>
        </div>
    );
}
