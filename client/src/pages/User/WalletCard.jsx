import { Wallet } from "lucide-react";

export default function WalletCard({ balance }) {
  return (
    <div className="bg-gradient-to-r from-green-500 to-emerald-600 
    text-white p-8 rounded-3xl shadow-2xl">
      <div className="flex justify-between items-center">
        <Wallet size={28} />
        <span className="text-2xl font-bold">
          ₹{balance}
        </span>
      </div>
      <p className="mt-4 text-sm">
        Available Wallet Balance
      </p>
    </div>
  );
}
