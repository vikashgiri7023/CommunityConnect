import { Sparkles } from "lucide-react";

export default function RecommendationCard({ openTasks }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl">
      <h3 className="font-semibold mb-4 flex gap-2 items-center">
        <Sparkles size={18} /> Smart Suggestions
      </h3>

      {openTasks > 2 ? (
        <p className="text-sm text-gray-500">
          You have multiple pending services. 
          Consider scheduling priority support.
        </p>
      ) : (
        <p className="text-sm text-gray-500">
          Everything looks smooth! 🎉
        </p>
      )}
    </div>
  );
}