
import { Loader2 } from 'lucide-react';

function LoadingScreen({ fullScreen = false }) {
  return (
    <div className={`flex flex-col justify-center items-center ${fullScreen ? 'h-[calc(100vh-80px)]' : 'h-full min-h-[400px]'} w-full bg-slate-50`}>
      <Loader2 size={48} className="text-blue-600 animate-spin mb-4" />
      <div className="flex flex-col items-center gap-2">
        <h3 className="text-lg font-semibold text-gray-800 animate-pulse">Memuat PlagCheck...</h3>
        <p className="text-sm text-gray-500">Mohon tunggu sebentar</p>
      </div>
    </div>
  );
}

export default LoadingScreen;
