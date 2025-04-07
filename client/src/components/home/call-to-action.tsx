import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export function CallToAction() {
  return (
    <section className="py-16 bg-gray-900 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Join Our Creative Community?</h2>
          <p className="text-gray-300 mb-8">
            Start sharing your designs today and connect with makers around the world
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/shops/create">
              <Button size="lg" className="w-full sm:w-auto">
                Create Your Shop
              </Button>
            </Link>
            <Link href="/explore">
              <Button variant="outline" size="lg" className="w-full sm:w-auto border-white text-white hover:bg-white hover:text-gray-900">
                Browse Models
              </Button>
            </Link>
          </div>
          
          <p className="mt-8 text-sm text-gray-400">
            Join 50,000+ creators already selling on 3D Model Hub
          </p>
        </div>
      </div>
    </section>
  );
}
