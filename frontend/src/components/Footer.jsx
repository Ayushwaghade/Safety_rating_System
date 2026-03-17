import { Shield } from 'lucide-react';

const Footer = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="text-white" />
            <span className="text-xl font-bold text-white">SafeTravel</span>
          </div>
          <p className="text-sm">Data-driven travel safety insights.</p>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Platform</h4>
          <button onClick={() => onNavigate('rating')} className="block text-sm">Check Safety</button>
          <button onClick={() => onNavigate('insights')} className="block text-sm">Crime Insights</button>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Company</h4>
          <button onClick={() => onNavigate('about')} className="block text-sm">About</button>
          <button onClick={() => onNavigate('feedback')} className="block text-sm">Feedback</button>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Legal</h4>
          <p className="text-sm">Privacy Policy</p>
          <p className="text-sm">Terms</p>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-sm">
        © 2024 SafeTravel
      </div>
    </footer>
  );
};

export default Footer;
