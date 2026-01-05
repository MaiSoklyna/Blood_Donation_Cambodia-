/**
 * Footer Component
 */
import { Link } from 'react-router-dom';
import { Droplet, Phone, Mail, MapPin, Facebook, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <Droplet className="w-8 h-8 text-red-500" fill="#ef4444" />
              <span className="font-bold text-xl text-white">BloodConnect</span>
            </Link>
            <p className="text-sm text-gray-400">
              Connecting blood donors with those in need across Cambodia. Every drop counts.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/hospitals" className="hover:text-red-500 transition-colors">Hospitals</Link></li>
              <li><Link to="/events" className="hover:text-red-500 transition-colors">Events</Link></li>
              <li><Link to="/blood-market" className="hover:text-red-500 transition-colors">Blood Market</Link></li>
              <li><Link to="/tips" className="hover:text-red-500 transition-colors">Donation Tips</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-red-500" />
                <span>+855 12 345 678</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-red-500" />
                <span>info@bloodconnect.kh</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-500" />
                <span>Phnom Penh, Cambodia</span>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold text-white mb-4">Follow Us</h4>
            <div className="flex gap-3">
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <hr className="border-gray-800 my-8" />

        <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
          <p>© 2024 BloodConnect Cambodia. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 md:mt-0">
            Made with <Heart className="w-4 h-4 text-red-500" fill="#ef4444" /> in Cambodia
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;