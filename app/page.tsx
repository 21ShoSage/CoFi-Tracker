import Link from 'next/link';
import { NextPage } from 'next';

const HomePage: NextPage = () => {
  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center"
      style={{
        backgroundImage: "url('/BSUWall.jpg')",
      }}
    >
      {/* Semi-transparent box behind the text */}
      <div className="bg-[#faf0e6]/30 backdrop-blur-[25px] rounded-2xl px-10 py-12 text-center text-white shadow-lg">
        {/* Website Name */}
        <h1 className="text-[#fff] text-4xl md:text-6xl font-bold mb-6 drop-shadow-lg">
          Welcome to CoFi Tracker
        </h1>

        <h2 className="text-xl md:text-2xl mb-8 drop-shadow-lg underline">
          By ShoSage
        </h2>

        {/* Button to Login Page */}
        <Link href="/login">
          <button className="bg-[#671E1E] hover:bg-[#C0C0C0] text-white font-semibold py-3 px-8 rounded-lg shadow-lg transition duration-300 ease-in-out transform hover:scale-105">
            Go to Login
          </button>
        </Link>
      </div>
    </div>
  );
};

export default HomePage;