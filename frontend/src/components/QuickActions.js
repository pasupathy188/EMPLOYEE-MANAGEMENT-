import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUserPlus, FiCalendar, FiFileText } from 'react-icons/fi';
const QuickActions = () => {
    const navigate = useNavigate();

    const actions = [
        {
            title: 'Add Employee',
            icon: FiUserPlus,
            path: '/employees', 
            color: 'bg-blue-600 hover:bg-blue-700',
        },
        {
            title: 'Apply for Leave',
            icon: FiCalendar,
            path: '/leaves',
            color: 'bg-green-600 hover:bg-green-700',
        },
        {
            title: 'View Reports',
            icon: FiFileText,
            path: '/leaves',
            color: 'bg-purple-600 hover:bg-purple-700',
        },
    ];

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {actions.map((action) => {
                    const Icon = action.icon;
                    return (
                        <button
                            key={action.title}
                            onClick={() => navigate(action.path)}
                            className={`${action.color} text-white p-4 rounded-lg shadow transition-colors flex items-center justify-center space-x-2`}
                        >
                            <Icon className="w-5 h-5" />
                            <span className="font-medium">{action.title}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default QuickActions;
