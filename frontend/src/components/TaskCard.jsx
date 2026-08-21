import React from 'react';
import { MapPin, Paperclip, Calendar, Trash2, Edit3, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { WeatherBadge } from './WeatherBadge';

export const TaskCard = ({ task, onEdit, onDelete, onStatusChange }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'DONE':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> DONE
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-3.5 h-3.5" /> IN PROGRESS
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-700/60 text-slate-300 border border-slate-600/40">
            <AlertCircle className="w-3.5 h-3.5 text-slate-400" /> PENDING
          </span>
        );
    }
  };

  const getPriorityTag = (priority) => {
    switch (priority) {
      case 'HIGH':
        return (
          <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-red-500/10 text-red-400 border border-red-500/20 uppercase tracking-wide">
            High Priority
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wide">
            Medium Priority
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-slate-800 text-slate-400 border border-slate-700 uppercase tracking-wide">
            Low Priority
          </span>
        );
    }
  };

  const getAttachmentUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const backendBase = import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL.replace('/api', '')
      : 'http://localhost:5000';
    return `${backendBase}${url}`;
  };

  const formattedDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <div className="group glass-panel p-5 rounded-2xl border border-slate-800 hover:border-slate-700/80 transition-all duration-200 hover:shadow-xl hover:shadow-indigo-500/5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            {getPriorityTag(task.priority)}
            {getStatusBadge(task.status)}
          </div>
          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition">
            <button
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition"
              title="Edit Task"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(task._id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <h3 className="font-semibold text-slate-100 text-lg mb-1 line-clamp-2 leading-snug">
          {task.title}
        </h3>

        {task.description && (
          <p className="text-slate-400 text-sm mb-4 line-clamp-3 leading-relaxed font-normal">
            {task.description}
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-slate-800/80 mt-2 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {task.location && (
            <div className="flex items-center gap-1.5 bg-slate-800/80 border border-slate-700/60 px-2.5 py-1 rounded-md text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-rose-400" />
              <span className="font-medium">{task.location}</span>
            </div>
          )}

          {task.weather && <WeatherBadge weather={task.weather} />}
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>{formattedDate ? `Due ${formattedDate}` : 'No due date'}</span>
          </div>

          {task.fileUrl && (
            <a
              href={getAttachmentUrl(task.fileUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-medium text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 rounded-md transition"
            >
              <Paperclip className="w-3.5 h-3.5" />
              <span>Attachment</span>
            </a>
          )}
        </div>

        {/* Quick status change button */}
        {task.status !== 'DONE' && (
          <button
            onClick={() => onStatusChange(task._id, 'DONE')}
            className="w-full mt-1 py-1.5 text-xs font-medium text-emerald-400 hover:text-white bg-emerald-500/10 hover:bg-emerald-600 border border-emerald-500/20 rounded-lg transition text-center"
          >
            Mark as Done ✓
          </button>
        )}
      </div>
    </div>
  );
};
