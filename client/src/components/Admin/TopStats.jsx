export default function TopStats({ stats }) {
  const cards = [
    { title: "Total Users", value: stats.totalUsers },
    { title: "Volunteers", value: stats.totalVolunteers },
    { title: "Total Tasks", value: stats.totalTasks },
    { title: "Completed", value: stats.completedTasks },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <div
          key={index}
          className="
            bg-white dark:bg-gray-800
            p-6
            rounded-2xl
            shadow-md
            hover:shadow-2xl
            transition transform
            hover:-translate-y-2
            hover:scale-105
            duration-300 ease-in-out
          "
        >
          <h3 className="text-gray-500 dark:text-gray-400 text-sm">
            {card.title}
          </h3>

          <p className="text-3xl font-bold mt-3 text-gray-900 dark:text-white">
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
