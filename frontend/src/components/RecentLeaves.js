import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiClock, FiCheckCircle, FiXCircle, FiLoader } from 'react-icons/fi';
const RecentLeaves = () => {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        fetchRecentLeaves();
    }, []);

    const fetchRecentLeaves = async () => {
        try {
            const response = await axios.get('/api/leaves?limit=5');
            setLeaves(response.data.leaves);
        } catch (error) {
            console.error('Error fetching recent leaves:', error);
        } finally {
            setLoading(false);
        }
    };
    const getStatusConfig = (status) => {
        switch (status) {
            case 'approved':
                return { icon: FiCheckCircle, color: 'text-green-500', bg: 'bg-green-50' };
            case 'rejected':
                return { icon: FiXCircle, color: 'text-red-500', bg: 'bg-red-50' };
            default: 
                return { icon: FiClock, color: 'text-yellow-500', bg: 'bg-yellow-50' };
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 h-full flex items-center justify-center">
                <FiLoader className="w-6 h-6 animate-spin text-gray-400" />
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full">
            <div className="p-6 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
            </div>
            <div className="p-6">
                {leaves.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No recent activity.</p>
                ) : (
                    <div className="space-y-4">
                        {leaves.map((leave) => {
                            const { icon: StatusIcon, color, bg } = getStatusConfig(leave.status);
                            return (
                                <div key={leave._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center space-x-3">
                                        <div className={`p-2 rounded-full ${bg}`}>
                                            <StatusIcon className={`w-5 h-5 ${color}`} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">
                                                {leave.employee ? `${leave.employee.firstName} ${leave.employee.lastName}` : 'Unknown Employee'}
                                            </p>
                                            <p className="text-xs text-gray-500 capitalize">{leave.leaveType}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${bg} ${color}`}>
                                            {leave.status}
                                        </span>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(leave.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecentLeaves;
