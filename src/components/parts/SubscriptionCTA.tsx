import { Mail } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

export function SubscriptionCTA() {
  return (
    <div className="bg-gray-100 p-8 rounded-lg my-12 text-center shadow-md">
      <Mail className="h-10 w-10 mx-auto text-primary mb-4" />
      <h3 className="text-2xl font-bold mb-2">Subscribe to Our Newsletter</h3>
      <p className="text-gray-600 mb-6 max-w-md mx-auto">
        Get the latest tech trends, startup news, and know-how delivered
        straight to your inbox every week.
      </p>
      <div className="flex flex-col sm:flex-row gap-2 max-w-sm mx-auto">
        <Input type="email" placeholder="Enter your email" className="w-full" />
        <Button className="w-full sm:w-auto">Subscribe</Button>
      </div>
    </div>
  );
}
