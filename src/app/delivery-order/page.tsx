'use client';

import { Header } from "@/components/common/Header";
import { DeliveryOrderCaptureWidget } from "@/components/widgets/DeliveryOrderCaptureWidget";

export default function DeliveryOrderPage() {
  return (
    <div className="flex flex-col h-full">
      <Header
        title="Delivery Order Capture"
        description="Scan a delivery order to automatically populate details."
      />
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          <DeliveryOrderCaptureWidget value={null} onChange={() => {}} />
        </div>
      </main>
    </div>
  );
}
