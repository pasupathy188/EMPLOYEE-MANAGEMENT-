import React from 'react';

/**
 * StatCard Component
 * 
 * This component displays a single statistic in a card format.
 * It is designed to be reusable for different types of stats (Employees, Leaves, etc.).
 * 
 * Props:
 * - title: The name of the statistic (e.g., "Total Employees")
 * - value: The actual number to display (e.g., 150)
 * - icon: The icon component to show
 * - color: The color theme for the icon and background (e.g., "blue", "green")
 * - onClick: (Optional) A function to run when the card is clicked
 */
const StatCard = ({ title, value, icon: Icon, color }) => {
    // We use a map to determine the color classes based on the 'color' prop
    // This makes it easy to add new colors later if needed
    const colorClasses = {
        blue: 'bg-blue-100 text-blue-600',
        green: 'bg-green-100 text-green-600',
        yellow: 'bg-yellow-100 text-yellow-600',
        red: 'bg-red-100 text-red-600',
        purple: 'bg-purple-100 text-purple-600',
    };

    // Default to blue if the color prop isn't found
    const selectedColorClass = colorClasses[color] || colorClasses.blue;

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-600">{title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                        {value}
                    </p>
                </div>
                <div className={`p-3 rounded-lg ${selectedColorClass}`}>
                    {/* We render the Icon component passed as a prop */}
                    <Icon className="w-8 h-8" />
                </div>
            </div>
        </div>
    );
};

export default StatCard;
