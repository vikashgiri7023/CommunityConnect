import { Award } from "lucide-react";

export default function LevelCard({ points }) {
  const level =
    points < 50 ? "Bronze" :
    points < 150 ? "Silver" :
    points < 300 ? "Gold" : "Platinum";

  return (
    <div className="bg-gradient-to-r from-yellow-400 to-orange-500 
    text-white p-8 rounded-3xl shadow-2xl">
      <div className="flex justify-between items-center">
        <Award size={32} />
        <span className="text-xl font-bold">{level}</span>
      </div>
      <p className="mt-4 text-sm">
        {points} reward points
      </p>
    </div>
  );
}