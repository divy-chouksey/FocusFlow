import { supabase, isCloudDbConfigured } from './supabase';

const STORAGE_KEY = 'focusflow.v1';

export const localStorageRepository = {
  load() {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  save(state) {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

    // Optional cloud database sync if Supabase environment variables are provided
    if (isCloudDbConfigured && supabase) {
      this.syncToCloud(state).catch((err) => {
        console.warn('Cloud DB auto-sync warning:', err.message);
      });
    }
  },

  clear() {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(STORAGE_KEY);
  },

  exportBackup(state) {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `focusflow_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  },

  async syncToCloud(state) {
    if (!supabase) return;

    try {
      // Upsert User Profile State
      await supabase.from('focusflow_user_state').upsert({
        id: 'default_user',
        has_onboarded: state.hasOnboarded,
        view: state.view,
        subject_xp: state.subjectXp,
        streak: state.streak,
        last_celebrated_score: state.lastCelebratedScore,
        last_insight_id: state.lastInsightId,
        updated_at: new Date().toISOString(),
      });

      // Upsert Tasks
      if (Array.isArray(state.tasks) && state.tasks.length > 0) {
        const taskRows = state.tasks.map((t) => ({
          id: t.id,
          user_id: 'default_user',
          title: t.title,
          estimated_minutes: t.estimatedMinutes,
          subject: t.subject,
          completed: t.completed,
          created_at: t.createdAt || new Date().toISOString(),
        }));
        await supabase.from('focusflow_tasks').upsert(taskRows);
      }
    } catch (error) {
      console.error('Error syncing to Supabase Cloud Database:', error);
    }
  },

  async fetchFromCloud() {
    if (!supabase) return null;

    try {
      const { data: userState } = await supabase
        .from('focusflow_user_state')
        .select('*')
        .eq('id', 'default_user')
        .maybeSingle();

      const { data: tasks } = await supabase
        .from('focusflow_tasks')
        .select('*');

      if (!userState && (!tasks || tasks.length === 0)) {
        return null;
      }

      const formattedTasks = (tasks || []).map((t) => ({
        id: t.id,
        title: t.title,
        estimatedMinutes: t.estimated_minutes,
        subject: t.subject,
        completed: t.completed,
        createdAt: t.created_at,
      }));

      return {
        hasOnboarded: userState?.has_onboarded ?? false,
        view: userState?.view || 'dashboard',
        subjectXp: userState?.subject_xp || {},
        streak: userState?.streak || 0,
        lastCelebratedScore: userState?.last_celebrated_score || 0,
        lastInsightId: userState?.last_insight_id || null,
        tasks: formattedTasks,
      };
    } catch (error) {
      console.warn('Could not fetch from Supabase Cloud DB:', error);
      return null;
    }
  }
};
