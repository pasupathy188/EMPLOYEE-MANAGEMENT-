import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FiUsers, FiBriefcase } from 'react-icons/fi';

/**
 * Departments Page
 * 
 * Displays a summary of all departments in the organization.
 * Shows the number of employees in each department.
 * Clicking a department takes you to the list of employees in that department.
 */
const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchDepartmentStats();
    }, []);

    const fetchDepartmentStats = async () => {
        try {
            // We use the existing stats API which gives us the breakdown
            const response = await axios.get('/api/employees/stats/overview');
            setDepartments(response.data.departments || []);
        } catch (error) {
            console.error('Error fetching department stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const colors = [
        'bg-blue-50 text-blue-700',
        'bg-purple-50 text-purple-700',
        'bg-pink-50 text-pink-700',
        'bg-indigo-50 text-indigo-700',
        'bg-teal-50 text-teal-700',
        'bg-orange-50 text-orange-700',
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Departments</h1>
                <p className="text-gray-600 mt-1">
                    Overview of your organization's departments
                </p>
            </div>

            {departments.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
                    <FiBriefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">No departments found.</p>
                    <p className="text-gray-400">Add employees to create departments.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {departments.map((dept, index) => (
                        <div
                            key={dept._id}
                            onClick={() => navigate(`/employees?department=${encodeURIComponent(dept._id)}`)}
                            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md transition-all transform hover:-translate-y-1"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-lg ${colors[index % colors.length]}`}>
                                    <FiBriefcase className="w-6 h-6" />
                                </div>
                                <div className="flex items-center text-gray-500">
                                    <FiUsers className="mr-2" />
                                    <span className="font-medium">{dept.count} Staff</span>
                                </div>
                            </div>

                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                                {dept._id}
                            </h3>
                            <p className="text-sm text-gray-500">
                                Click to view all employees in {dept._id}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Departments;
