import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { PlusCircle, DollarSign, Users } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      title: "Create & Upload",
      description: "Design your 3D model or scan a physical object and upload it to your shop",
      icon: <PlusCircle className="w-8 h-8 text-primary" />,
      bgColor: "bg-blue-100"
    },
    {
      title: "Sell & Earn",
      description: "Set your prices and subscription tiers to monetize your creativity",
      icon: <DollarSign className="w-8 h-8 text-green-600" />,
      bgColor: "bg-green-100"
    },
    {
      title: "Grow Community",
      description: "Connect with makers, share tips, and build your following",
      icon: <Users className="w-8 h-8 text-purple-600" />,
      bgColor: "bg-purple-100"
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-r from-blue-50 to-violet-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">How It Works</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Join our community in three simple steps
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className={`w-16 h-16 ${step.bgColor} rounded-full flex items-center justify-center mx-auto mb-4`}>
                {step.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-gray-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <Link href="/auth">
            <Button size="lg">
              Start Creating Today
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
