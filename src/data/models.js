/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {number} estimatedMinutes
 * @property {string} subject
 * @property {boolean} completed
 * @property {string} createdAt
 */

/**
 * @typedef {Object} FocusSession
 * @property {string} id
 * @property {string} taskId
 * @property {string} startTime
 * @property {string} endTime
 * @property {number} plannedMinutes
 * @property {number} actualMinutes
 * @property {number} distractionCount
 * @property {number} breaksTaken
 * @property {number} breaksSkipped
 * @property {boolean} abandonedEarly
 */

/**
 * @typedef {Object} DailyLog
 * @property {string} date
 * @property {number} tasksPlanned
 * @property {number} tasksCompleted
 * @property {number} totalStudyMinutes
 * @property {number} totalDistractions
 * @property {number} focusScore
 * @property {FocusSession[]} sessions
 */

export const DEFAULT_SUBJECT = 'General';

export const starterTasks = [
  {
    id: 'task-systems-review',
    title: 'Complete Systems Architecture Review',
    estimatedMinutes: 45,
    subject: 'Mathematics',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-q3-objectives',
    title: 'Draft Q3 Objectives',
    estimatedMinutes: 30,
    subject: 'Physics',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-daily-standup',
    title: 'Daily Standup',
    estimatedMinutes: 15,
    subject: 'History',
    completed: true,
    createdAt: new Date().toISOString(),
  },
];
