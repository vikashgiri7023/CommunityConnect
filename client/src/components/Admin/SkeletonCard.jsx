export default function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow animate-pulse">
      <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
      <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
    </div>
  );
}
