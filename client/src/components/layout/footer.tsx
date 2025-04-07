import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand section */}
          <div>
            <div className="flex items-center mb-4">
              <svg className="h-8 w-8 text-primary" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 4a3 3 0 110 6 3 3 0 010-6zm0 10c-2.21 0-4-1.79-4-4 0-.5.1-.97.25-1.41A4.94 4.94 0 0112 11a4.94 4.94 0 013.75-1.41c.15.44.25.91.25 1.41 0 2.21-1.79 4-4 4z"/>
              </svg>
              <span className="ml-2 text-xl font-bold">3D Model Hub</span>
            </div>
            <p className="text-gray-400 mb-4">
              The marketplace for 3D printable models and designs
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>
          
          {/* Explore section */}
          <div>
            <h3 className="text-lg font-medium mb-4">Explore</h3>
            <ul className="space-y-2">
              <li><Link href="/models/featured"><a className="text-gray-400 hover:text-white">Featured Models</a></Link></li>
              <li><Link href="/categories"><a className="text-gray-400 hover:text-white">Categories</a></Link></li>
              <li><Link href="/shops"><a className="text-gray-400 hover:text-white">Creator Shops</a></Link></li>
              <li><Link href="/subscriptions"><a className="text-gray-400 hover:text-white">Subscription Plans</a></Link></li>
              <li><Link href="/models/free"><a className="text-gray-400 hover:text-white">Free Models</a></Link></li>
            </ul>
          </div>
          
          {/* Community section */}
          <div>
            <h3 className="text-lg font-medium mb-4">Community</h3>
            <ul className="space-y-2">
              <li><Link href="/forums"><a className="text-gray-400 hover:text-white">Forums</a></Link></li>
              <li><Link href="/learn"><a className="text-gray-400 hover:text-white">Learning Hub</a></Link></li>
              <li><Link href="/guides/scanning"><a className="text-gray-400 hover:text-white">3D Scanning Guide</a></Link></li>
              <li><Link href="/creator-program"><a className="text-gray-400 hover:text-white">Creator Program</a></Link></li>
              <li><Link href="/events"><a className="text-gray-400 hover:text-white">Events</a></Link></li>
            </ul>
          </div>
          
          {/* Company section */}
          <div>
            <h3 className="text-lg font-medium mb-4">Company</h3>
            <ul className="space-y-2">
              <li><Link href="/about"><a className="text-gray-400 hover:text-white">About Us</a></Link></li>
              <li><Link href="/blog"><a className="text-gray-400 hover:text-white">Blog</a></Link></li>
              <li><Link href="/careers"><a className="text-gray-400 hover:text-white">Careers</a></Link></li>
              <li><Link href="/contact"><a className="text-gray-400 hover:text-white">Contact</a></Link></li>
              <li><Link href="/privacy"><a className="text-gray-400 hover:text-white">Privacy Policy</a></Link></li>
              <li><Link href="/terms"><a className="text-gray-400 hover:text-white">Terms of Service</a></Link></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-gray-800 text-center">
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} 3D Model Hub. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
