import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <div className="min-h-screen bg-background text-text-primary selection:bg-accent-blue/30 flex flex-col">
      <Navbar />
      <main className="flex-1 w-full relative">
        <Outlet />
      </main>
    </div>
  );
}
