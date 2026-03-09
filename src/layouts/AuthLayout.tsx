import { Outlet } from 'react-router-dom';
import { Logo } from '../components/Logo';

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-100 to-gray-300">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col items-center justify-center w-5/12 bg-[#1A3673] p-12">
        <Logo />
      </div>
      
      {/* Right Panel */}
      <div className="flex flex-col items-center justify-center w-full lg:w-7/12 p-8">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
