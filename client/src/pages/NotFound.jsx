import { Link } from 'react-router-dom';
export default function NotFound() { return <div className="mx-auto max-w-md py-24 text-center"><p className="text-6xl font-bold text-[#D4AF37]">404</p><h1 className="mt-3 text-2xl font-bold">Page not found</h1><p className="mt-2 text-stone-300">The page you requested doesn’t exist.</p><Link to="/" className="btn-primary mt-6">Return home</Link></div>; }
