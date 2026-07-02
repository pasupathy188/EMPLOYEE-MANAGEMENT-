import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { FiSave, FiX } from 'react-icons/fi'

const LeaveForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    leaveType: 'vacation',
    startDate: '',
    endDate: '',
    reason: ''
  })
  const [days, setDays] = useState(0)

  useEffect(() => {
    if (id) {
      fetchLeave()
    }
  }, [id])

  useEffect(() => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate)
      const end = new Date(formData.endDate)
      if (start <= end) {
        const timeDiff = end.getTime() - start.getTime()
        const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1
        setDays(daysDiff)
      } else {
        setDays(0)
      }
    }
  }, [formData.startDate, formData.endDate])

  const fetchLeave = async () => {
    try {
      const response = await axios.get(`/api/leaves/${id}`)
      const leave = response.data
      setFormData({
        leaveType: leave.leaveType || 'vacation',
        startDate: leave.startDate
          ? new Date(leave.startDate).toISOString().split('T')[0]
          : '',
        endDate: leave.endDate
          ? new Date(leave.endDate).toISOString().split('T')[0]
          : '',
        reason: leave.reason || ''
      })
    } catch (error) {
      console.error('Error fetching leave:', error)
      alert('Error fetching leave')
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (id) {
        await axios.put(`/api/leaves/${id}`, formData)
      } else {
        await axios.post('/api/leaves', formData)
      }

      navigate('/leaves')
    } catch (error) {
      alert(
        error.response?.data?.message ||
          error.response?.data?.errors?.[0]?.msg ||
          'Error saving leave request'
      )
    } finally {
      setLoading(false)
    }
  }

  const leaveTypes = [
    { value: 'sick', label: 'Sick Leave' },
    { value: 'vacation', label: 'Vacation' },
    { value: 'personal', label: 'Personal' },
    { value: 'maternity', label: 'Maternity' },
    { value: 'paternity', label: 'Paternity' },
    { value: 'bereavement', label: 'Bereavement' },
    { value: 'other', label: 'Other' }
  ]

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          {id ? 'Edit Leave Request' : 'Apply for Leave'}
        </h1>
        <p className="text-gray-600 mt-1">
          {id ? 'Update your leave request' : 'Submit a new leave request'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Leave Type *
          </label>
          <select
            name="leaveType"
            value={formData.leaveType}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
          >
            {leaveTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date *
            </label>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              required
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date *
            </label>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              required
              min={formData.startDate || new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        {days > 0 && (
          <div className="p-3 bg-primary-50 border border-primary-200 rounded-lg">
            <p className="text-sm text-primary-700">
              <strong>Total Days:</strong> {days} day(s)
            </p>
          </div>
        )}

        {formData.startDate && formData.endDate && days === 0 && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">
              End date must be after start date
            </p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reason *
          </label>
          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            required
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
            placeholder="Please provide a reason for your leave request..."
          />
        </div>

        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate('/leaves')}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors flex items-center"
          >
            <FiX className="mr-2 w-5 h-5" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || days === 0}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <FiSave className="mr-2 w-5 h-5" />
            {loading ? 'Saving...' : id ? 'Update Leave' : 'Submit Leave'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default LeaveForm

