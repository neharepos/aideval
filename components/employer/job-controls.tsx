'use client'

import { useState } from 'react'
import { deleteJob, updateJobStatus } from '@/app/actions/manage-job'
import { Trash2, Pause, Play, AlertCircle } from 'lucide-react'

export function JobControls({ jobId, currentStatus }: { jobId: string, currentStatus: string }) {
  const [isLoading, setIsLoading] = useState(false)
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)

  const handleStatusToggle = async () => {
    setIsLoading(true)
    const newStatus = currentStatus === 'open' ? 'closed' : 'open'
    await updateJobStatus(jobId, newStatus)
    setIsLoading(false)
  }

  const handleDelete = async () => {
    setIsLoading(true)
    await deleteJob(jobId)
    setIsLoading(false)
  }

  return (
    <div className="flex items-center gap-2">
      {showConfirmDelete ? (
        <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 p-1 rounded-md border border-red-200 dark:border-red-800">
          <span className="text-xs text-red-700 dark:text-red-400 font-medium px-1 flex items-center gap-1">
            <AlertCircle size={14} /> Confirm?
          </span>
          <button
            onClick={handleDelete}
            disabled={isLoading}
            className="text-xs bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 disabled:opacity-50"
          >
            Yes
          </button>
          <button
            onClick={() => setShowConfirmDelete(false)}
            className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
          >
            No
          </button>
        </div>
      ) : (
        <>
          <button
            onClick={handleStatusToggle}
            disabled={isLoading || currentStatus === 'draft'}
            title={currentStatus === 'open' ? 'Pause Job' : 'Reactivate Job'}
            className={`p-2 rounded-md transition-colors ${
              currentStatus === 'open' 
                ? 'text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20' 
                : 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
            } disabled:opacity-30`}
          >
            {currentStatus === 'open' ? <Pause size={18} /> : <Play size={18} />}
          </button>
          
          <button
            onClick={() => setShowConfirmDelete(true)}
            disabled={isLoading}
            title="Delete Job"
            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors disabled:opacity-30"
          >
            <Trash2 size={18} />
          </button>
        </>
      )}
    </div>
  )
}
