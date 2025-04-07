import { Star } from "lucide-react";

type Testimonial = {
  id: number;
  name: string;
  role: string;
  avatarUrl: string;
  content: string;
  rating: number;
};

export function Testimonials() {
  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: "Alex Johnson",
      role: "Creator since 2022",
      avatarUrl: "https://randomuser.me/api/portraits/men/54.jpg",
      content: "I've been able to turn my 3D modeling hobby into a profitable side business. The subscription model works great for my regular customers.",
      rating: 5
    },
    {
      id: 2,
      name: "Maria Lopez",
      role: "Maker since 2023",
      avatarUrl: "https://randomuser.me/api/portraits/women/54.jpg",
      content: "As someone new to 3D printing, I love finding models that are verified to print well. The community forums have been invaluable for learning.",
      rating: 5
    },
    {
      id: 3,
      name: "James Wilson",
      role: "Business owner",
      avatarUrl: "https://randomuser.me/api/portraits/men/86.jpg",
      content: "3D Model Hub has completely transformed my small business. I scan custom products and sell the designs, creating a whole new revenue stream.",
      rating: 5
    }
  ];

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">What Our Community Says</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Join thousands of satisfied creators and customers
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="bg-gray-100 p-6 rounded-lg">
              <div className="flex items-center mb-4">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className="w-5 h-5" 
                      fill={i < testimonial.rating ? "currentColor" : "none"} 
                    />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 mb-4">
                "{testimonial.content}"
              </p>
              <div className="flex items-center">
                <img 
                  src={testimonial.avatarUrl} 
                  alt={`${testimonial.name} avatar`} 
                  className="w-10 h-10 rounded-full mr-3 object-cover"
                />
                <div>
                  <h4 className="font-medium text-gray-900">{testimonial.name}</h4>
                  <p className="text-sm text-gray-600">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
