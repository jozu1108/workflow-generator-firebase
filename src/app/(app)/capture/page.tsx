
import { Header } from "@/components/common/Header";
import CameraDataCapture from "./CameraDataCapture";

export default function CapturePage() {
  return (
    <div className="flex flex-col h-full">
      <Header
        title="AI Data Capture"
        description="Scan a packing slip or label to automatically populate data fields."
      />
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          <CameraDataCapture />
        </div>
      </main>
    </div>
  );
}
