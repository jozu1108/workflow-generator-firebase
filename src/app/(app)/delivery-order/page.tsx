
import { Header } from "@/components/common/Header";
import DeliveryOrderCapture from "./DeliveryOrderCapture";

export default function DeliveryOrderPage() {
  return (
    <div className="flex flex-col h-full">
      <Header
        title="AI Delivery Order Capture"
        description="Scan a delivery order form to automatically create a shipment entry."
      />
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          <DeliveryOrderCapture />
        </div>
      </main>
    </div>
  );
}
