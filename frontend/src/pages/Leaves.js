import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import {
  FiPlus,
  FiSearch,
  FiEdit,
  FiTrash2,
  FiCheck,
  FiX,
  FiClock
} from 'react-icons/fi'
import { format } from 'date-fns'

const Leaves = () => {
  const { isManager, user } = useAuth()
  const navigate = useNavigate()
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchLeaves()
  }, [currentPage, statusFilter])

  const fetchLeaves = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage,
        limit: 10,
        ...(statusFilter && { status: statusFilter })
      })

      const response = await axios.get(`/api/leaves?${params}`)
      setLeaves(response.data.leaves)
      setTotalPages(response.data.totalPages)
    } catch (error) {
      console.error('Error fetching leaves:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (id, status, rejectionReason = '') => {
    try {
      await axios.put(`/api/leaves/${id}/approve`, {
        status,
        rejectionReason
      })
      fetchLeaves()
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating leave')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this leave request?')) {
      return
    }

    try {
      await axios.delete(`/api/leaves/${id}`)
      fetchLeaves()
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting leave')
    }
  }

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    }
    const icons = {
      pending: FiClock,
      approved: FiCheck,
      rejected: FiX
    }
    const Icon = icons[status] || FiClock

    return (
      <span
        className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
          styles[status] || 'bg-gray-100 text-gray-800'
        }`}
      >
        <Icon className="mr-1 w-3 h-3" />
        {status}
      </span>
    )
  }

  const getLeaveTypeBadge = (type) => {
    const colors = {
      sick: 'bg-red-100 text-red-800',
      vacation: 'bg-blue-100 text-blue-800',
      personal: 'bg-purple-100 text-purple-800',
      maternity: 'bg-pink-100 text-pink-800',
      paternity: 'bg-indigo-100 text-indigo-800',
      bereavement: 'bg-gray-100 text-gray-800',
      other: 'bg-gray-100 text-gray-800'
    }
    return (
      <span
        className={`px-2 py-1 text-xs font-semibold rounded-full ${
          colors[type] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Leave Requests</h1>
          <p className="text-gray-600 mt-1">Manage employee leave requests</p>
        </div>
        <Link
          to="/leaves/new"
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <FiPlus className="mr-2 w-5 h-5" />
          Apply for Leave
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search leaves..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Leaves List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : leaves.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <p className="text-gray-500">No leave requests found</p>
          </div>
        ) : (
          leaves.map((leave) => (
            <div
              key={leave._id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {leave.employee?.firstName} {leave.employee?.lastName}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {leave.employee?.department} • {leave.employee?.email}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Leave Type</p>
                      {getLeaveTypeBadge(leave.leaveType)}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Duration</p>
                      <p className="text-sm font-medium text-gray-900">
                        {format(new Date(leave.startDate), 'MMM dd, yyyy')} -{' '}
                        {format(new Date(leave.endDate), 'MMM dd, yyyy')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {leave.days} day(s)
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Status</p>
                      {getStatusBadge(leave.status)}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 mb-1">Reason</p>
                    <p className="text-sm text-gray-900">{leave.reason}</p>
                  </div>

                  {leave.rejectionReason && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
                      <p className="text-xs text-red-700">
                        <strong>Rejection Reason:</strong> {leave.rejectionReason}
                      </p>
                    </div>
                  )}

                  {leave.approvedBy && (
                    <div className="mt-2 text-xs text-gray-500">
                      {leave.status === 'approved' ? 'Approved' : 'Rejected'} by{' '}
                      {leave.approvedBy?.name} on{' '}
                      {format(new Date(leave.approvedAt), 'MMM dd, yyyy')}
                    </div>
                  )}
                </div>

                <div className="mt-4 md:mt-0 md:ml-4 flex flex-col space-y-2">
                  {leave.status === 'pending' && (
                    <>
                      {isManager ? (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleApprove(leave._id, 'approved')}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center text-sm"
                          >
                            <FiCheck className="mr-1 w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              const reason = prompt('Enter rejection reason:')
                              if (reason) {
                                handleApprove(leave._id, 'rejected', reason)
                              }
                            }}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center text-sm"
                          >
                            <FiX className="mr-1 w-4 h-4" />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <div className="flex space-x-2">
                          <button
                            onClick={() =>
                              navigate(`/leaves/${leave._id}/edit`)
                            }
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center text-sm"
                          >
                            <FiEdit className="mr-1 w-4 h-4" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(leave._id)}
                            className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors flex items-center text-sm"
                          >
                            <FiTrash2 className="mr-1 w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <button
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Leaves

