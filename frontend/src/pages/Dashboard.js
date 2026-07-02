import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiXCircle
} from 'react-icons/fi'
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import StatCard from '../components/StatCard'
import RecentLeaves from '../components/RecentLeaves'
import QuickActions from '../components/QuickActions'

const Dashboard = () => {
  const [employeeStats, setEmployeeStats] = useState(null)
  const [leaveStats, setLeaveStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [empRes, leaveRes] = await Promise.all([
        axios.get('/api/employees/stats/overview'),
        axios.get('/api/leaves/stats/overview')
      ])
      setEmployeeStats(empRes.data)
      setLeaveStats(leaveRes.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  const departmentData = employeeStats?.departments?.map((dept) => ({
    name: dept._id,
    employees: dept.count
  })) || []

  const leaveTypeData = leaveStats?.byType?.map((type) => ({
    name: type._id.charAt(0).toUpperCase() + type._id.slice(1),
    count: type.count
  })) || []

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your organization</p>
      </div>

      {/* Quick Actions and Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <QuickActions />

          {/* Employee Stats Grid */}
          <h2 className="text-lg font-semibold text-gray-900">Employee Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Employees"
              value={employeeStats?.total || 0}
              icon={FiUsers}
              color="blue"
            />
            <StatCard
              title="Active"
              value={employeeStats?.active || 0}
              icon={FiUserCheck}
              color="green"
            />
            <StatCard
              title="Inactive"
              value={employeeStats?.inactive || 0}
              icon={FiUserX}
              color="yellow"
            />
            <StatCard
              title="Terminated"
              value={employeeStats?.terminated || 0}
              icon={FiUserX}
              color="red"
            />
          </div>

          {/* Leave Stats Grid */}
          <h2 className="text-lg font-semibold text-gray-900 pt-4">Leave Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Leaves"
              value={leaveStats?.total || 0}
              icon={FiCalendar}
              color="blue"
            />
            <StatCard
              title="Pending"
              value={leaveStats?.pending || 0}
              icon={FiClock}
              color="yellow"
            />
            <StatCard
              title="Approved"
              value={leaveStats?.approved || 0}
              icon={FiCheckCircle}
              color="green"
            />
            <StatCard
              title="Rejected"
              value={leaveStats?.rejected || 0}
              icon={FiXCircle}
              color="red"
            />
          </div>
        </div>

        {/* Right Column: Recent Activity */}
        <div className="lg:col-span-1">
          <RecentLeaves />
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Employees by Department
          </h2>
          <div className="h-[300px] w-full">
            {departmentData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="employees" fill="#0ea5e9" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <p>No department data available</p>
                <p className="text-sm mt-2">Add employees to see statistics</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Leaves by Type
          </h2>
          <div className="h-[300px] w-full">
            {leaveTypeData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leaveTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {leaveTypeData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <p>No leave data available</p>
                <p className="text-sm mt-2">Apply for leave to see statistics</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

