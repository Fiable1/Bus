import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const [emojiHover, setEmojiHover] = useState(false);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">📦</span>
            <div>
              <h3 className="font-bold text-primary-700">StockHub</h3>
              <p className="text-xs text-gray-500">Smart Stock Management</p>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <Link to="/" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">Home</Link>
            <Link to="/reports" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">Reports</Link>
            <Link to="/products" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">Products</Link>
          </div>

          <div className="flex items-center space-x-2">
            <span
              className="text-xl cursor-pointer transition-all duration-300"
              style={{ transform: emojiHover ? 'scale(1.3)' : 'scale(1)', color: emojiHover ? '#d946ef' : '#0ea5e9' }}
              onMouseEnter={() => setEmojiHover(true)}
              onMouseLeave={() => setEmojiHover(false)}
            >
              ✨
            </span>
            <p className="text-sm text-gray-500">&copy; {year} StockHub. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
