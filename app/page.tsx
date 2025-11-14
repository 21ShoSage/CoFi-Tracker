'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const HomePage = () => {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/login');
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center p-4"
      style={{
        backgroundImage: "url('/BSUWall.jpg')",
      }}
    >
      <div className="flex flex-col w-full max-w-3xl">
        <div className="bg-[#faf0e6]/30 backdrop-blur-[25px] rounded-2xl px-10 py-12 text-center text-white shadow-lg">
          <h1 className="text-[#fff] text-4xl md:text-6xl font-bold mb-6 drop-shadow-lg">
            Welcome to CoFi Tracker
          </h1>

          <h2 className="text-xl md:text-2xl mb-8 drop-shadow-lg underline">
            By ShoSage
          </h2>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
