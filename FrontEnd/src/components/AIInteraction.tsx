import RadialCard from './RadialCard';
import useVapi from '../hooks/use-vapi';

export default function AIInteraction() {
  const { isSessionActive } = useVapi();

  return (
    <div className="relative flex flex-col items-center justify-center px-6 py-16 min-h-[50vh] overflow-hidden">
      <div className="absolute inset-0 bg-terracotta/60"></div>

      <div className="relative z-10 max-w-4xl mx-auto w-full mb-12">
        <div className="relative flex items-center">
          <div className="bg-white rounded-2xl shadow-2xl py-6 px-8 pr-44 md:pr-52 flex-1">
            <h2 className="text-3xl md:text-4xl font-bold text-terracotta leading-tight">
              What's in your pantry today?
            </h2>
          </div>
          <div className="absolute -right-4 md:-right-8 bottom-0">
            <img
              src="/Untitled design (5).png"
              alt="Chef character"
              className="w-40 h-40 md:w-48 md:h-48 object-contain"
            />
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <RadialCard />
      </div>

      <p className="mt-10 text-white text-center text-base md:text-lg font-semibold drop-shadow-lg z-10">
        {isSessionActive ? 'Listening...' : 'Tap to tell me what ingredients you have'}
      </p>
    </div>
  );
}
