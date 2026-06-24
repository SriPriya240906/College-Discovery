export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-black to-gray-950 text-white py-12 mt-16 border-t border-gray-800">
      <div className="max-w-6xl mx-auto px-8">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">🎓 CollegeHub</h3>
            <p className="text-gray-500">
              Helping students discover and compare colleges with ease. Your gateway to informed educational decisions.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-500">
              <li><a href="/" className="hover:text-white transition">Browse Colleges</a></li>
              <li><a href="/compare" className="hover:text-white transition">Compare</a></li>
              <li><a href="/wishlist" className="hover:text-white transition">Wishlist</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">About</h4>
            <p className="text-gray-500 text-sm">
              CollegeHub is your premier platform for college discovery and comparison across Tamil Nadu. 
              Make informed decisions about your education with comprehensive data and comparisons.
            </p>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 text-center text-gray-600">
          <p>&copy; 2026 CollegeHub. All rights reserved.</p>
          <p className="text-sm mt-2">Made with 💙 for students | Covering Chennai, Coimbatore, Tirunelveli & Tenkasi</p>
        </div>
      </div>
    </footer>
  );
}
