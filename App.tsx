
import React, { useState, useEffect, useCallback, useRef } from 'react';
import TopBar from './components/TopBar';
import TrackerPage from './components/TrackerPage';
import TasksPage from './components/TasksPage';
import ReportsPage from './components/ReportsPage';
import SettingsPage from './components/SettingsPage';
import ProgressPage from './components/CharacterPage';
import CalendarPage from './components/CalendarPage';
import HabitTrackerPage from './components/HabitTrackerPage';
import TodayPage from './components/TodayPage';
import CategoryModal from './components/modals/CategoryModal';
import GoalModal from './components/modals/GoalModal';
import TaskModal from './components/modals/TaskModal';
import SessionModal from './components/modals/SessionModal';
import PomodoroModal from './components/modals/PomodoroModal';
import HabitModal from './components/modals/HabitModal';
import AchievementToast from './components/AchievementToast';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Page, ITask, IGoal, ICategory, ISession, ICurrentTask, Priority, PomodoroSettings, IAppSettings, ICharacter, IAchievement, IDailyQuestState, IDailyQuest, IEvent, ITalent, IHabit, IJournalEntry, ITheme } from './types';
import { formatTime, formatDateToYYYYMMDD } from './utils/time';
import { DEFAULT_CATEGORIES, ACHIEVEMENTS_LIST, DAILY_QUESTS_POOL, SHOP_ITEMS, TALENT_TREE, WEEKLY_CHALLENGES, DAILY_QUEST_REROLL_COST, APP_THEMES } from './constants';

type TaskModalDefaults = { day?: string; group?: Priority; weekOffset?: number };

const getWeekId = (date: Date, weekStartDay: 'Monday' | 'Sunday'): string => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const day = d.getUTCDay(); // Sunday - 0, Monday - 1
    let diff;
    if (weekStartDay === 'Sunday') {
        diff = d.getUTCDate() - day;
    } else { // Monday
        diff = d.getUTCDate() - day + (day === 0 ? -6 : 1);
    }
    d.setUTCDate(diff);
    d.setUTCHours(0, 0, 0, 0);
    const year = d.getUTCFullYear();
    const firstDayOfYear = new Date(Date.UTC(year, 0, 1));
    const pastDaysOfYear = (d.getTime() - firstDayOfYear.getTime()) / 86400000;
    const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getUTCDay() + 1) / 7);
    return `${year}-${String(weekNumber).padStart(2, '0')}`;
};

// FIX: Error on line 41: Type '() => void' is not assignable to type 'FC<{}>'. The component was not returning any JSX. This is fixed by adding a return statement at the end of the component.
const App: React.FC = () => {
  // Page navigation state
  const [appSettings, setAppSettings] = useLocalStorage<IAppSettings>('appSettings', {
    weekStartDay: 'Monday',
    accentColor: 'blue',
    disableDeleteConfirmations: false,
    defaultTaskPriority: 'Средний',
    enableGamification: true,
    theme: 'dark',
    showSecondsInTracker: true,
    enableWeeklyBoss: true,
    autoStartPomodoroBreaks: false,
    autoStartPomodoroWork: false,
    defaultPage: 'today',
    // FIX: Added missing 'compactTasks' property to align with IAppSettings interface.
    compactTasks: false,
  });

  const [currentPage, setCurrentPage] = useLocalStorage<Page>('currentPage', appSettings.defaultPage || 'today');

  // Data state
  const [tasks, setTasks] = useLocalStorage<ITask[]>('allTasks', []);
  const [goals, setGoals] = useLocalStorage<IGoal[]>('weeklyGoals', []);
  const [customCategories, setCustomCategories] = useLocalStorage<ICategory[]>('customCategories', []);
  const [sessions, setSessions] = useLocalStorage<ISession[]>('trackedSessions', []);
  const [pomodoroSettings, setPomodoroSettings] = useLocalStorage<PomodoroSettings>('pomodoroSettings', { work: 25, shortBreak: 5, longBreak: 15 });
  const [deletedDefaultCategories, setDeletedDefaultCategories] = useLocalStorage<{[key:string]: boolean}>('deletedDefaultCategories', {});
  const [character, setCharacter] = useLocalStorage<ICharacter>('character', {
    name: 'Герой',
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    unlockedAchievements: [],
    pomodoroCyclesCompleted: 0,
    eventLog: [],
    gold: 0,
    inventory: [],
    equipment: { weapon: null, armor: null, trinket: null },
    talentPoints: 0,
    unlockedTalents: [],
    weeklyChallengeState: { weekId: '', challengeId: null, currentHp: 0, isCompleted: false, rewardClaimed: false },
    dailyQuestRerolls: 0,
    unlockedThemes: APP_THEMES.filter(t => t.isDefault).map(t => t.id),
  });
  const [dailyQuests, setDailyQuests] = useLocalStorage<IDailyQuestState>('dailyQuests', { date: null, quests: [] });
  const [habits, setHabits] = useLocalStorage<IHabit[]>('habits', []);
  const [journalEntries, setJournalEntries] = useLocalStorage<IJournalEntry[]>('journalEntries', []);
  const [scratchpad, setScratchpad] = useLocalStorage<string>('scratchpad', '');


  // Timer state
  const [currentTask, setCurrentTask] = useState<ICurrentTask>({ id: 0, name: "Нет активной задачи" });
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timerDisplay, setTimerDisplay] = useState('00:00:00');

  // Modal state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ICategory | null>(null);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<IGoal | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ITask | null>(null);
  const [taskModalDefaults, setTaskModalDefaults] = useState<TaskModalDefaults>({});
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<{session: ISession, index: number} | null>(null);
  const [isPomodoroOpen, setIsPomodoroOpen] = useState(false);
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<IHabit | null>(null);

  // Achievement Toast State
  const [toasts, setToasts] = useState<IAchievement[]>([]);
  
  // Ref for level tracking
  const prevLevelRef = useRef(character.level);

  // Event Log Logic
  const addEvent = useCallback((event: Omit<IEvent, 'id' | 'timestamp'>) => {
    if (!appSettings.enableGamification) return;

    const newEvent: IEvent = {
        ...event,
        id: `event-${Date.now()}-${Math.random()}`,
        timestamp: new Date().toISOString(),
    };

    setCharacter(prev => ({
        ...prev,
        eventLog: [newEvent, ...prev.eventLog],
    }));
  }, [setCharacter, appSettings.enableGamification]);
  
    // Helper function to get all active bonus multipliers
  const getBonusMultipliers = useCallback(() => {
    const bonuses = {
        task_xp_boost: 1.0,
        time_xp_boost: 1.0,
        gold_gain_boost: 1.0,
        quest_reward_boost: 1.0,
        reduce_xp_to_next_level: 1.0,
        high_priority_gold: 0,
    };

    const allTalents: ITalent[] = Object.values(TALENT_TREE).flat();
    character.unlockedTalents.forEach(talentId => {
        const talent = allTalents.find(t => t.id === talentId);
        if (talent) {
            if (talent.effect.type === 'reduce_xp_to_next_level') {
                 bonuses.reduce_xp_to_next_level -= talent.effect.value / 100;
            } else {
                 bonuses[talent.effect.type] += talent.effect.value / 100;
            }
        }
    });

    Object.values(character.equipment).forEach(itemId => {
        const item = SHOP_ITEMS.find(i => i.id === itemId);
        if (item) {
            bonuses[item.bonus.type] = (bonuses[item.bonus.type] || 0) + item.bonus.value / 100;
        }
    });

    return bonuses;
  }, [character.unlockedTalents, character.equipment]);
  
  const dealDamageToBoss = useCallback((damage: number) => {
      if (!appSettings.enableGamification || !appSettings.enableWeeklyBoss || damage <= 0) return;
      setCharacter(prev => {
          if (!prev.weeklyChallengeState.challengeId || prev.weeklyChallengeState.isCompleted) {
              return prev;
          }
          const newHp = Math.max(0, prev.weeklyChallengeState.currentHp - damage);
          const isCompleted = newHp === 0;
          if (isCompleted && !prev.weeklyChallengeState.isCompleted) {
              addEvent({ icon: '☠️', text: `Вы победили босса: ${WEEKLY_CHALLENGES.find(c => c.id === prev.weeklyChallengeState.challengeId)?.name}!` });
          }
          return {
              ...prev,
              weeklyChallengeState: {
                  ...prev.weeklyChallengeState,
                  currentHp: newHp,
                  isCompleted: isCompleted,
              }
          }
      });
  }, [setCharacter, appSettings.enableGamification, appSettings.enableWeeklyBoss, addEvent]);

  // Unified Reward Logic
  const gainRewards = useCallback((xp: number, gold: number) => {
      if (!appSettings.enableGamification) return;

      const bonuses = getBonusMultipliers();
      const finalXp = Math.round(xp * (xp > 0 ? bonuses.task_xp_boost : bonuses.time_xp_boost));
      const finalGold = Math.round(gold * bonuses.gold_gain_boost);

      if (finalXp > 0) dealDamageToBoss(finalXp);

      setCharacter(prev => {
          let newXp = prev.xp + finalXp;
          let newLevel = prev.level;
          let newTalentPoints = prev.talentPoints;
          let xpToLevel = prev.xpToNextLevel;

          while (newXp >= xpToLevel) {
              newLevel++;
              newXp -= xpToLevel;
              newTalentPoints += 1;
              xpToLevel = Math.floor(100 * Math.pow(1.2, newLevel - 1) * bonuses.reduce_xp_to_next_level);
          }
          
          let newGold = prev.gold + finalGold;
          
          if (finalGold > 0) {
              addEvent({ icon: '💰', text: `Получено ${finalGold} золота` });
          }

          return {
              ...prev,
              xp: newXp,
              level: newLevel,
              xpToNextLevel: xpToLevel,
              talentPoints: newTalentPoints,
              gold: newGold,
          };
      });
  }, [setCharacter, appSettings.enableGamification, getBonusMultipliers, dealDamageToBoss, addEvent]);

  // Weekly Challenge (Boss) Setup
  useEffect(() => {
    if (!appSettings.enableGamification || !appSettings.enableWeeklyBoss) return;
    const currentWeekId = getWeekId(new Date(), appSettings.weekStartDay);
    if (character.weeklyChallengeState.weekId !== currentWeekId) {
        const newBoss = WEEKLY_CHALLENGES[Math.floor(Math.random() * WEEKLY_CHALLENGES.length)];
        setCharacter(prev => ({
            ...prev,
            weeklyChallengeState: {
                weekId: currentWeekId,
                challengeId: newBoss.id,
                currentHp: newBoss.maxHp,
                isCompleted: false,
                rewardClaimed: false,
            }
        }));
        addEvent({ icon: '⚔️', text: `Новый еженедельный босс: ${newBoss.name}!` });
    }
  }, [appSettings.enableGamification, appSettings.enableWeeklyBoss, appSettings.weekStartDay, setCharacter, addEvent]);

  // Toast handling logic
  const showToast = useCallback((achievement: IAchievement) => {
      setToasts(prev => [...prev, achievement]);
      setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== achievement.id));
      }, 5000);
  }, []);

  // Theme management
  useEffect(() => {
    document.documentElement.classList.remove('light');
    document.documentElement.classList.add('dark');
    if (appSettings.theme !== 'dark') {
        setAppSettings(s => ({ ...s, theme: 'dark' }));
    }
  }, [appSettings.theme, setAppSettings]);
  
  // Page migration for users who had 'character' or 'map' selected
  useEffect(() => {
    const oldPages: string[] = ['character', 'map'];
    if (oldPages.includes(currentPage)) {
        setCurrentPage('progress');
    }
  }, [currentPage, setCurrentPage]);
  
  const generateNewQuests = useCallback(() => {
      const today = formatDateToYYYYMMDD(new Date());
      const shuffled = [...DAILY_QUESTS_POOL].sort(() => 0.5 - Math.random());
      const newQuests: IDailyQuest[] = shuffled.slice(0, 3).map(q => ({
          ...q,
          progress: 0,
          completed: false,
      }));
      setDailyQuests({ date: today, quests: newQuests });
  }, [setDailyQuests]);

  // Daily Quest Generation
  useEffect(() => {
    if (!appSettings.enableGamification) return;
    const today = formatDateToYYYYMMDD(new Date());
    if (dailyQuests.date !== today) {
        generateNewQuests();
        setCharacter(prev => ({ ...prev, dailyQuestRerolls: 0 }));
    }
  }, [dailyQuests.date, appSettings.enableGamification, generateNewQuests, setCharacter]);
  
  // Timer interval
  useEffect(() => {
    let interval: number;
    if (isRunning) {
      interval = window.setInterval(() => {
        const now = Date.now();
        const elapsed = now - startTime;
        setElapsedTime(elapsed);
        setTimerDisplay(formatTime(elapsed, appSettings.showSecondsInTracker));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, startTime, appSettings.showSecondsInTracker]);

  // Level Up Event
  useEffect(() => {
    if (!appSettings.enableGamification) return;
    if (character.level > prevLevelRef.current) {
        addEvent({
            icon: '⬆️',
            text: `Достигнут уровень ${character.level}!`
        });
    }
    prevLevelRef.current = character.level;
  }, [character.level, addEvent, appSettings.enableGamification]);


  // Achievement Check
  useEffect(() => {
      if (!appSettings.enableGamification) return;

      const newlyUnlocked: string[] = [];
      ACHIEVEMENTS_LIST.forEach(achievement => {
          if (!character.unlockedAchievements.includes(achievement.id)) {
              if (achievement.check(character, tasks, sessions)) {
                  newlyUnlocked.push(achievement.id);
                  showToast(achievement);
                  addEvent({ icon: achievement.icon, text: `Достижение получено: ${achievement.name}` });
              }
          }
      });

      if (newlyUnlocked.length > 0) {
          setCharacter(prev => ({
              ...prev,
              unlockedAchievements: [...prev.unlockedAchievements, ...newlyUnlocked],
          }));
      }
  }, [tasks, sessions, character, setCharacter, showToast, appSettings.enableGamification, addEvent]);

  const allCategories = [
    ...DEFAULT_CATEGORIES.filter(c => !deletedDefaultCategories[c.id]),
    ...customCategories
  ];

  const startTask = (task: { id: number, name: string }) => {
    if (isRunning) {
      stopTimer(false); // Stop current task without showing modal
    }
    setCurrentTask(task);
    setStartTime(Date.now());
    setIsRunning(true);
    setTimerDisplay(formatTime(0, appSettings.showSecondsInTracker));
  };
  
  const stopTimer = useCallback((showModal: boolean = true) => {
    if (!isRunning) return;
    setIsRunning(false);
    const endTime = new Date();
    const newSession: ISession = {
      name: currentTask.name,
      start: new Date(startTime),
      end: endTime,
      date: formatDateToYYYYMMDD(endTime),
    };
    const updatedSessions = [...sessions, newSession];
    setSessions(updatedSessions);

    // Update Daily Quests & Add XP/Gold
    if (appSettings.enableGamification) {
        const trackedMinutes = elapsedTime / 60000;
        const bonuses = getBonusMultipliers();
        setDailyQuests(prev => {
            const newQuests = prev.quests.map(q => {
                if (q.type === 'track_time' && !q.completed) {
                    const newProgress = q.progress + trackedMinutes;
                    if (newProgress >= q.goal) {
                        q.completed = true;
                        q.progress = q.goal;
                        const questXp = Math.round(q.reward * bonuses.quest_reward_boost);
                        const questGold = Math.round((q.goldReward || 0) * bonuses.quest_reward_boost);
                        gainRewards(questXp, questGold);
                        addEvent({ icon: '✔️', text: `Задание выполнено: ${q.description}` });
                    } else {
                        q.progress = newProgress;
                    }
                }
                return q;
            });
            return {...prev, quests: newQuests};
        });
        
        const xpForTime = Math.floor(elapsedTime / (1000 * 60 * 5));
        const goldForTime = Math.floor(elapsedTime / (1000 * 60 * 10));
        gainRewards(xpForTime, goldForTime);
    }

    setCurrentTask({ id: 0, name: "Нет активной задачи" });
    setTimerDisplay("00:00:00");
    setElapsedTime(0);

  }, [isRunning, startTime, elapsedTime, currentTask.name, sessions, setSessions, appSettings.enableGamification, setDailyQuests, gainRewards, addEvent, getBonusMultipliers]);
  
  const handleSaveCategory = (categoryData: Omit<ICategory, 'id'> & { id?: string }) => {
    if (categoryData.id) {
      setCustomCategories(customCategories.map(c => c.id === categoryData.id ? { ...c, ...categoryData } : c));
      setDeletedDefaultCategories(prev => ({...prev, [categoryData.id!]: false}));
    } else {
      setCustomCategories([...customCategories, { ...categoryData, id: `custom-${Date.now()}` }]);
    }
  };

  const handleDeleteCategory = (categoryId: string) => {
      if (DEFAULT_CATEGORIES.some(c => c.id === categoryId)) {
          setDeletedDefaultCategories(prev => ({ ...prev, [categoryId]: true}));
      } else {
          setCustomCategories(customCategories.filter(c => c.id !== categoryId));
      }
  }

  const handleSaveGoal = (goalData: Omit<IGoal, 'id' | 'weekOffset'> & { id?: number }) => {
    if (goalData.id) {
        setGoals(goals.map(g => g.id === goalData.id ? {...g, name: goalData.name} : g));
    } else {
        const newGoal: IGoal = {
            id: Date.now(),
            name: goalData.name,
            weekOffset: 0, // Should be set based on current week view in TasksPage
        };
        setGoals([...goals, newGoal]);
    }
  }

  const handleSaveTask = (taskData: Omit<ITask, 'id'> & { id?: number }) => {
    if (taskData.id) {
        setTasks(tasks.map(t => t.id === taskData.id ? { ...t, ...taskData } : t));
    } else {
        const newTask: ITask = {
            id: Date.now(),
            name: taskData.name,
            priority: taskData.priority,
            status: taskData.status,
            day: taskData.day,
            priorityGroup: taskData.priorityGroup,
            weekOffset: taskData.status === 'active' && !taskData.recurrence ? (taskData.weekOffset ?? 0) : undefined,
            completedDates: [],
            recurrence: taskData.recurrence,
        };
        setTasks([...tasks, newTask]);
    }
  }
  
  const handleToggleTaskCompletion = useCallback((taskId: number, date: string) => {
    setTasks(prevTasks => prevTasks.map(task => {
        if (task.id === taskId) {
            const completedDates = task.completedDates || [];
            const isCompleted = completedDates.includes(date);
            let newCompletedDates;

            if (isCompleted) {
                newCompletedDates = completedDates.filter(d => d !== date);
            } else {
                newCompletedDates = [...completedDates, date];
                if (appSettings.enableGamification) {
                    let xp = 0;
                    let gold = 0;
                    if (task.priority === 'Высокий') { xp = 15; gold = 15; }
                    else if (task.priority === 'Средний') { xp = 10; gold = 10; }
                    else { xp = 5; gold = 5; }
                    gainRewards(xp, gold);

                    const bonuses = getBonusMultipliers();
                    if (task.priority === 'Высокий' && bonuses.high_priority_gold > 0) {
                        setCharacter(prev => ({...prev, gold: prev.gold + bonuses.high_priority_gold}));
                        addEvent({ icon: '💰', text: `Бонусное золото за задачу: +${bonuses.high_priority_gold}` });
                    }
                }
                 // Handle Daily Quests
                if (appSettings.enableGamification) {
                    const bonuses = getBonusMultipliers();
                    setDailyQuests(prev => {
                        const newQuests = prev.quests.map(q => {
                           if (q.type === 'complete_tasks' && !q.completed) {
                                let shouldIncrement = true;
                                if (q.id === 'complete_1_high_task' && task.priority !== 'Высокий') {
                                    shouldIncrement = false;
                                }
                                
                                if(shouldIncrement) {
                                    const newProgress = q.progress + 1;
                                    if(newProgress >= q.goal) {
                                        q.completed = true;
                                        q.progress = q.goal;
                                        const questXp = Math.round(q.reward * bonuses.quest_reward_boost);
                                        const questGold = Math.round((q.goldReward || 0) * bonuses.quest_reward_boost);
                                        gainRewards(questXp, questGold);
                                        addEvent({ icon: '✔️', text: `Задание выполнено: ${q.description}` });
                                    } else {
                                        q.progress = newProgress;
                                    }
                                }
                           }
                           return q;
                        });
                        return {...prev, quests: newQuests};
                    });
                }
            }
            return { ...task, completedDates: newCompletedDates };
        }
        return task;
    }));
  }, [setTasks, appSettings.enableGamification, gainRewards, setDailyQuests, addEvent, getBonusMultipliers, setCharacter]);

  const handleSaveSession = (sessionData: ISession, index: number) => {
      const newSessions = [...sessions];
      newSessions[index] = sessionData;
      setSessions(newSessions);
  };

  const handleDeleteSession = (index: number) => {
      const newSessions = [...sessions];
      newSessions.splice(index, 1);
      setSessions(newSessions);
  };

  const handleOpenSessionModal = (session: ISession, index: number) => {
    setEditingSession({ session, index });
    setIsSessionModalOpen(true);
  };
  
  const handlePomodoroCycleComplete = useCallback(() => {
    if (!appSettings.enableGamification) return;
    setCharacter(prev => ({
        ...prev,
        pomodoroCyclesCompleted: (prev.pomodoroCyclesCompleted || 0) + 1,
    }))
  }, [appSettings.enableGamification, setCharacter]);
  
  const handleClearSessions = () => {
      if(window.confirm('Вы уверены, что хотите удалить все отслеженные сессии? Это действие необратимо.')) {
          setSessions([]);
      }
  };

  const handleRerollDailyQuests = () => {
      if (character.gold < DAILY_QUEST_REROLL_COST) {
          alert('Недостаточно золота для смены заданий!');
          return;
      }
      if (window.confirm(`Сменить ежедневные задания за ${DAILY_QUEST_REROLL_COST} золота?`)) {
          setCharacter(prev => ({
              ...prev,
              gold: prev.gold - DAILY_QUEST_REROLL_COST,
              dailyQuestRerolls: (prev.dailyQuestRerolls || 0) + 1,
          }));
          generateNewQuests();
          addEvent({icon: '🔄', text: `Ежедневные задания были изменены за ${DAILY_QUEST_REROLL_COST} золота.`})
      }
  };

  const handleCharacterReset = () => {
    if (window.confirm('Вы уверены, что хотите сбросить весь прогресс персонажа? Это действие необратимо.')) {
        setCharacter(prev => ({
            ...prev,
            level: 1,
            xp: 0,
            xpToNextLevel: 100,
            unlockedAchievements: [],
            pomodoroCyclesCompleted: 0,
            eventLog: [],
            gold: 0,
            inventory: [],
            equipment: { weapon: null, armor: null, trinket: null },
            talentPoints: 0,
            unlockedTalents: [],
            weeklyChallengeState: { ...prev.weeklyChallengeState, challengeId: null, currentHp: 0, isCompleted: false, rewardClaimed: false },
        }));
    }
  }

  const handleSaveHabit = (habitData: Omit<IHabit, 'id' | 'creationDate' | 'completedDates'> & { id?: string }) => {
    if (habitData.id) {
        setHabits(habits.map(h => h.id === habitData.id ? { ...h, ...habitData } : h));
    } else {
        const newHabit: IHabit = {
            id: `habit-${Date.now()}`,
            name: habitData.name,
            icon: habitData.icon,
            color: habitData.color,
            creationDate: formatDateToYYYYMMDD(new Date()),
            completedDates: [],
        };
        setHabits([...habits, newHabit]);
    }
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits(habits.filter(h => h.id !== habitId));
  };
  
  const handleToggleHabitCompletion = (habitId: string, date: string) => {
      setHabits(prevHabits => prevHabits.map(habit => {
          if (habit.id === habitId) {
              const completedDates = habit.completedDates || [];
              const isCompleted = completedDates.includes(date);
              let newCompletedDates;
              if (isCompleted) {
                  newCompletedDates = completedDates.filter(d => d !== date);
              } else {
                  newCompletedDates = [...completedDates, date];
                  // Reward for completing a habit
                  gainRewards(2, 2); 
              }
              return { ...habit, completedDates: newCompletedDates };
          }
          return habit;
      }));
  };

  const handleBuyTheme = (theme: ITheme) => {
      setCharacter(prev => {
          if (prev.gold < theme.cost) {
              alert('Недостаточно золота!');
              return prev;
          }
          if (prev.unlockedThemes.includes(theme.id)) return prev;

          addEvent({ icon: '🎨', text: `Куплена новая тема: ${theme.name}` });
          return {
              ...prev,
              gold: prev.gold - theme.cost,
              unlockedThemes: [...prev.unlockedThemes, theme.id],
          };
      });
  };

  const handleSaveJournalEntry = (date: string, text: string) => {
    setJournalEntries(prev => {
        const entryIndex = prev.findIndex(e => e.date === date);
        if (entryIndex > -1) {
            const newEntries = [...prev];
            if (text.trim() === '') { // Remove entry if text is empty
                newEntries.splice(entryIndex, 1);
            } else {
                newEntries[entryIndex] = { ...newEntries[entryIndex], text };
            }
            return newEntries;
        } else if (text.trim() !== '') {
            return [...prev, { date, text }];
        }
        return prev;
    });
  };

  const currentTheme = APP_THEMES.find(t => t.id === appSettings.accentColor) || APP_THEMES.find(t => t.isDefault)!;

  const renderPage = () => {
    switch (currentPage) {
      case 'today':
        return <TodayPage tasks={tasks} habits={habits} dailyQuests={dailyQuests.quests} scratchpad={scratchpad} onScratchpadChange={setScratchpad} onToggleTaskCompletion={handleToggleTaskCompletion} onToggleHabitCompletion={handleToggleHabitCompletion} onOpenTaskModal={(task, defaults) => { setEditingTask(task); setTaskModalDefaults(defaults); setIsTaskModalOpen(true); }} settings={appSettings} theme={currentTheme} />;
      case 'tasks':
        return <TasksPage tasks={tasks} goals={goals} settings={appSettings} onOpenTaskModal={(task, defaults) => { setEditingTask(task); setTaskModalDefaults(defaults); setIsTaskModalOpen(true); }} onOpenGoalModal={(goal) => { setEditingGoal(goal); setIsGoalModalOpen(true); }} onUpdateTasks={setTasks} onUpdateGoals={setGoals} onToggleTaskCompletion={handleToggleTaskCompletion} theme={currentTheme}/>;
      case 'tracker':
        return <TrackerPage currentTask={currentTask} isRunning={isRunning} stopTimer={stopTimer} startTask={startTask} onOpenCategoryModal={(cat) => { setEditingCategory(cat); setIsCategoryModalOpen(true); }} customCategories={customCategories} sessions={sessions} deletedDefaultCategories={deletedDefaultCategories} onDeleteCategory={handleDeleteCategory} settings={appSettings} onOpenPomodoro={() => setIsPomodoroOpen(true)} theme={currentTheme}/>;
      case 'reports':
        return <ReportsPage sessions={sessions} customCategories={customCategories} deletedDefaultCategories={deletedDefaultCategories} settings={appSettings} onOpenSessionModal={handleOpenSessionModal} onDeleteSession={handleDeleteSession} theme={currentTheme}/>;
      case 'settings':
        return <SettingsPage pomodoroSettings={pomodoroSettings} appSettings={appSettings} character={character} onPomodoroSettingsChange={setPomodoroSettings} onAppSettingsChange={setAppSettings} onCharacterReset={handleCharacterReset} onClearSessions={handleClearSessions} onRerollQuests={handleRerollDailyQuests} theme={currentTheme} />;
      case 'progress':
        return <ProgressPage character={character} setCharacter={setCharacter} dailyQuests={dailyQuests.quests} tasks={tasks} sessions={sessions} settings={appSettings} onBuyTheme={handleBuyTheme} theme={currentTheme}/>;
      case 'calendar':
        return <CalendarPage tasks={tasks} sessions={sessions} character={character} settings={appSettings} journalEntries={journalEntries} onSaveJournalEntry={handleSaveJournalEntry} theme={currentTheme}/>;
      case 'habits':
        return <HabitTrackerPage habits={habits} onOpenHabitModal={(habit) => { setEditingHabit(habit); setIsHabitModalOpen(true); }} onDeleteHabit={handleDeleteHabit} onToggleComplete={handleToggleHabitCompletion} theme={currentTheme} />;
    }
  }

  return (
    <div className={`min-h-screen bg-slate-900 text-white transition-colors duration-300 font-sans`}>
      <TopBar
        currentPage={currentPage}
        currentTask={currentTask}
        timerDisplay={timerDisplay}
        onNavigate={setCurrentPage}
        settings={appSettings}
        theme={currentTheme}
      />
      <main className="container mx-auto px-4 py-6">
        {renderPage()}
      </main>
      {isCategoryModalOpen && (
        <CategoryModal
          isOpen={isCategoryModalOpen}
          onClose={() => setIsCategoryModalOpen(false)}
          onSave={handleSaveCategory}
          category={editingCategory}
        />
      )}
      {isGoalModalOpen && (
        <GoalModal
          isOpen={isGoalModalOpen}
          onClose={() => setIsGoalModalOpen(false)}
          onSave={handleSaveGoal}
          goal={editingGoal}
        />
      )}
      {isTaskModalOpen && (
        <TaskModal
          isOpen={isTaskModalOpen}
          onClose={() => setIsTaskModalOpen(false)}
          onSave={handleSaveTask}
          task={editingTask}
          defaults={taskModalDefaults}
          defaultPrioritySetting={appSettings.defaultTaskPriority}
        />
      )}
      {isSessionModalOpen && (
        <SessionModal
          isOpen={isSessionModalOpen}
          onClose={() => setIsSessionModalOpen(false)}
          onSave={handleSaveSession}
          onDelete={handleDeleteSession}
          sessionData={editingSession}
        />
      )}
       {isHabitModalOpen && (
        <HabitModal
          isOpen={isHabitModalOpen}
          onClose={() => setIsHabitModalOpen(false)}
          onSave={handleSaveHabit}
          habit={editingHabit}
        />
      )}
      {isPomodoroOpen && (
          <PomodoroModal
              isOpen={isPomodoroOpen}
              onClose={() => setIsPomodoroOpen(false)}
              settings={pomodoroSettings}
              onCycleComplete={handlePomodoroCycleComplete}
          />
      )}
      <div className="fixed bottom-4 right-4 space-y-2 z-50">
          {toasts.map(toast => <AchievementToast key={toast.id} achievement={toast} />)}
      </div>
    </div>
  );
};

// FIX: Errors in index.tsx, index-1.tsx, index-1-1.tsx on line 4: Module '"file:///App"' has no default export. Added a default export for the App component.
export default App;
