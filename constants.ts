import { ICategory, Priority, IAchievement, IDailyQuest, IItem, ITalent, IWeeklyChallenge, TalentBranch, ITheme } from './types';

export const DEFAULT_CATEGORIES: ICategory[] = [
    { name: 'Работа', icon: '🎧', color: 'bg-red-600', id: 'cat-1', dailyGoalMinutes: 240 }, // 4 hours
    { name: 'Спорт', icon: '💪', color: 'bg-green-600', id: 'cat-2', dailyGoalMinutes: 60 }, // 1 hour
    { name: 'Чтение', icon: '📚', color: 'bg-purple-600', id: 'cat-3' },
    { name: 'Развлечения', icon: '📺', color: 'bg-yellow-600', id: 'cat-4' },
    { name: 'Учеба', icon: '💻', color: 'bg-blue-600', id: 'cat-5' },
    { name: 'Дом', icon: '🧹', color: 'bg-pink-600', id: 'cat-6' },
    { name: 'Хобби', icon: '🎨', color: 'bg-orange-500', id: 'cat-7' },
    { name: 'Социальное', icon: '💬', color: 'bg-teal-500', id: 'cat-8' },
];

export const DAYS_OF_WEEK = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
export const DAY_COLORS = ['red', 'yellow', 'green', 'purple', 'orange', 'cyan', 'fuchsia'];
export const PRIORITY_GROUPS: Priority[] = ['Высокий', 'Средний', 'Низкий'];
export const AVAILABLE_EMOJIS = ['💡', '💰', '🧠', '☕', '🧘', '🚗', '🎨', '🚀', '🛒', '📝', '🛠️', '💤', '🍳', '🐶', '🌱', '🎸', '💬', '💊', '🏃‍♀️', '✈️', '🏠', '🎁', '🌐', '📈', '⚖️', '🎼', '🎭', '🏀', '⚽', '🖥️', '📱', '🤝', '💧', '🚭', '🥦', '🧘‍♀️', '📖'];

export const CHARACTER_RANKS = [
  { level: 1, title: 'Новичок', icon: '🔰', theme: { border: 'border-yellow-500', text: 'text-yellow-500 dark:text-yellow-400' } },
  { level: 5, title: 'Ученик', icon: '⚔️', theme: { border: 'border-blue-500', text: 'text-blue-500 dark:text-blue-400' } },
  { level: 10, title: 'Воин', icon: '🛡️', theme: { border: 'border-green-500', text: 'text-green-500 dark:text-green-400' } },
  { level: 15, title: 'Ветеран', icon: '🔱', theme: { border: 'border-purple-500', text: 'text-purple-500 dark:text-purple-400' } },
  { level: 20, title: 'Мастер', icon: '👑', theme: { border: 'border-red-500', text: 'text-red-500 dark:text-red-400' } },
  { level: 25, title: 'Легенда', icon: '🌟', theme: { border: 'border-orange-500', text: 'text-orange-500 dark:text-orange-400' } },
];

export const APP_THEMES: ITheme[] = [
    { 
        id: 'blue', name: 'Синий (По умолчанию)', cost: 0, isDefault: true, 
        colors: { text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-600', border: 'border-blue-600' }
    },
    { 
        id: 'green', name: 'Зеленый', cost: 0, isDefault: true, 
        colors: { text: 'text-green-600 dark:text-green-400', bg: 'bg-green-600', border: 'border-green-600' }
    },
    { 
        id: 'purple', name: 'Фиолетовый', cost: 0, isDefault: true, 
        colors: { text: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-600', border: 'border-purple-600' }
    },
    { 
        id: 'red', name: 'Красный', cost: 0, isDefault: true, 
        colors: { text: 'text-red-600 dark:text-red-400', bg: 'bg-red-600', border: 'border-red-600' }
    },
    { 
        id: 'sunrise', name: 'Рассвет', cost: 500, isDefault: false, 
        colors: { text: 'text-orange-500 dark:text-orange-400', bg: 'bg-orange-500', border: 'border-orange-500' }
    },
    { 
        id: 'cyberpunk', name: 'Киберпанк', cost: 1000, isDefault: false, 
        colors: { text: 'text-cyan-400 dark:text-cyan-300', bg: 'bg-cyan-500', border: 'border-cyan-400' }
    },
];


export const SHOP_ITEMS: IItem[] = [
    // --- Common Items ---
    { id: 'w_1', name: 'Ржавый кинжал', description: '+5% к опыту от задач', icon: '🗡️', type: 'weapon', cost: 150, rarity: 'common', source: 'shop', bonus: { type: 'task_xp_boost', value: 5 } },
    { id: 'a_1', name: 'Кожаная куртка', description: '+5% к опыту от трекера', icon: '🧥', type: 'armor', cost: 150, rarity: 'common', source: 'shop', bonus: { type: 'time_xp_boost', value: 5 } },
    { id: 't_1', name: 'Медный компас', description: '+5% к получаемому золоту', icon: '🧭', type: 'trinket', cost: 150, rarity: 'common', source: 'shop', bonus: { type: 'gold_gain_boost', value: 5 } },
    
    // --- Uncommon Items ---
    { id: 'w_2', name: 'Железный топор', description: '+10% к опыту от задач', icon: '🪓', type: 'weapon', cost: 500, rarity: 'uncommon', source: 'shop', bonus: { type: 'task_xp_boost', value: 10 } },
    { id: 'a_2', name: 'Кольчуга', description: '+10% к опыту от трекера', icon: '⛓️', type: 'armor', cost: 500, rarity: 'uncommon', source: 'shop', bonus: { type: 'time_xp_boost', value: 10 } },
    { id: 't_2', name: 'Серебряный перстень', description: '+10% к получаемому золоту', icon: '💍', type: 'trinket', cost: 500, rarity: 'uncommon', source: 'shop', bonus: { type: 'gold_gain_boost', value: 10 } },
    
    // --- Rare Items ---
    { id: 'w_3', name: 'Молот усердия', description: '+15% к опыту от задач', icon: '🔨', type: 'weapon', cost: 1200, rarity: 'rare', source: 'shop', bonus: { type: 'task_xp_boost', value: 15 } },
    { id: 'a_3', name: 'Мантия концентрации', description: '+15% к опыту от трекера', icon: '🥋', type: 'armor', cost: 1200, rarity: 'rare', source: 'shop', bonus: { type: 'time_xp_boost', value: 15 } },
    { id: 't_3', name: 'Золотые песочные часы', description: '+15% к получаемому золоту', icon: '⏳', type: 'trinket', cost: 1200, rarity: 'rare', source: 'shop', bonus: { type: 'gold_gain_boost', value: 15 } },

    // --- Epic Boss Drops ---
    { id: 'boss_w_1', name: 'Клинок Дракона Прокрастинации', description: '+20% к опыту от задач. Задачи с высоким приоритетом приносят +25 золота.', icon: '🐉', type: 'weapon', cost: 9999, rarity: 'epic', source: 'boss_drop', bonus: { type: 'high_priority_gold', value: 25 } },
    { id: 'boss_a_1', name: 'Доспех Недельного Плана', description: '+20% к опыту от трекера. +10% к наградам за ежедневные задания.', icon: '🗓️', type: 'armor', cost: 9999, rarity: 'epic', source: 'boss_drop', bonus: { type: 'quest_reward_boost', value: 10 } },
    { id: 'boss_t_1', name: 'Око Фокуса', description: '+20% к получаемому золоту. +10% к опыту от трекера.', icon: '👁️', type: 'trinket', cost: 9999, rarity: 'epic', source: 'boss_drop', bonus: { type: 'time_xp_boost', value: 10 } },
];

// FIX: `TalentBranch` type was not imported, causing an error.
export const TALENT_TREE: { [branch in TalentBranch]: ITalent[] } = {
    discipline: [ // "Воин" - Task-focused
        { id: 'd1', name: 'Мастер Задач', description: 'Увеличивает получаемый опыт от всех задач на 5%.', branch: 'discipline', icon: '💪', cost: 1, requiredLevel: 2, dependencies: [], effect: { type: 'task_xp_boost', value: 5 } },
        { id: 'd2', name: 'Охотник за головами', description: 'Задачи с высоким приоритетом приносят дополнительно 10 золота.', branch: 'discipline', icon: '🎯', cost: 2, requiredLevel: 4, dependencies: ['d1'], effect: { type: 'high_priority_gold', value: 10 } },
        { id: 'd3', name: 'Комбо-удар', description: 'Каждая 10-я выполненная задача в неделю дает бонусный опыт.', branch: 'discipline', icon: '🥊', cost: 2, requiredLevel: 8, dependencies: ['d2'], effect: { type: 'task_xp_boost', value: 0 } }, // Special logic needed
        { id: 'd4', name: 'Сокрушитель', description: 'Увеличивает получаемый опыт от всех задач еще на 10%.', branch: 'discipline', icon: '💥', cost: 3, requiredLevel: 12, dependencies: ['d3'], effect: { type: 'task_xp_boost', value: 10 } },
    ],
    focus: [ // "Маг" - Time-tracking focused
        { id: 'f1', name: 'Концентрация', description: 'Увеличивает получаемый опыт от трекера времени на 10%.', branch: 'focus', icon: '🧠', cost: 1, requiredLevel: 2, dependencies: [], effect: { type: 'time_xp_boost', value: 10 } },
        { id: 'f2', name: 'Глубокая Работа', description: 'Первый час работы, отслеженный за день, приносит в 2 раза больше опыта.', branch: 'focus', icon: '🔮', cost: 2, requiredLevel: 4, dependencies: ['f1'], effect: { type: 'time_xp_boost', value: 0 } }, // Special logic needed
        { id: 'f3', name: 'Золотой Поток', description: 'Увеличивает количество золота, получаемое от трекера времени на 15%.', branch: 'focus', icon: '💰', cost: 2, requiredLevel: 8, dependencies: ['f2'], effect: { type: 'gold_gain_boost', value: 15 } },
        { id: 'f4', name: 'Повелитель Времени', description: 'Увеличивает получаемый опыт от трекера времени еще на 15%.', branch: 'focus', icon: '⏳', cost: 3, requiredLevel: 12, dependencies: ['f3'], effect: { type: 'time_xp_boost', value: 15 } },
    ],
    perseverance: [ // "Следопыт" - General progression
        { id: 'p1', name: 'Быстрое Обучение', description: 'Уменьшает количество опыта, необходимое для следующего уровня на 5%.', branch: 'perseverance', icon: '🏃', cost: 1, requiredLevel: 2, dependencies: [], effect: { type: 'reduce_xp_to_next_level', value: 5 } },
        { id: 'p2', name: 'Ежедневный Бонус', description: 'Увеличивает награды за выполнение ежедневных заданий на 10%.', branch: 'perseverance', icon: '☀️', cost: 2, requiredLevel: 4, dependencies: ['p1'], effect: { type: 'quest_reward_boost', value: 10 } },
        { id: 'p3', name: 'Кладоискатель', description: 'Увеличивает все получаемое золото на 10%.', branch: 'perseverance', icon: '🗺️', cost: 2, requiredLevel: 8, dependencies: ['p2'], effect: { type: 'gold_gain_boost', value: 10 } },
        { id: 'p4', name: 'Легендарный Путь', description: 'Уменьшает необходимое количество опыта для уровня еще на 10%.', branch: 'perseverance', icon: '🌟', cost: 3, requiredLevel: 12, dependencies: ['p3'], effect: { type: 'reduce_xp_to_next_level', value: 10 } },
    ],
};

export const WEEKLY_CHALLENGES: IWeeklyChallenge[] = [
    {
        id: 'boss_procrastination',
        name: 'Дракон Прокрастинации',
        description: 'Этот хитрый зверь питается отложенными делами. Победите его, выполняя задачи и отслеживая время!',
        icon: '🐲',
        maxHp: 5000,
        lootTable: {
            guaranteed: { gold: [500, 750], xp: [1000, 1500] },
            items: [{ id: 'boss_w_1', chance: 0.1 }],
        }
    },
    {
        id: 'boss_distraction',
        name: 'Гидра Отвлечений',
        description: 'Каждая голова этой гидры - новое уведомление. Сосредоточьтесь, чтобы отрубить их все!',
        icon: '🐍',
        maxHp: 7500,
        lootTable: {
            guaranteed: { gold: [600, 850], xp: [1200, 1800] },
            items: [{ id: 'boss_a_1', chance: 0.1 }],
        }
    },
    {
        id: 'boss_burnout',
        name: 'Голем Выгорания',
        description: 'Этот медленный, но мощный противник истощает ваши силы. Победите его планомерной и регулярной работой.',
        icon: '🗿',
        maxHp: 10000,
        lootTable: {
            guaranteed: { gold: [700, 1000], xp: [1500, 2200] },
            items: [{ id: 'boss_t_1', chance: 0.1 }],
        }
    }
];

export const ACHIEVEMENTS_LIST: IAchievement[] = [
  {
    id: 'level_5', name: 'Ученик', description: 'Достигните 5-го уровня.', icon: '⚔️',
    check: (character) => character.level >= 5,
  },
  {
    id: 'level_10', name: 'Воин', description: 'Достигните 10-го уровня.', icon: '🛡️',
    check: (character) => character.level >= 10,
  },
  {
    id: 'level_25', name: 'Легенда', description: 'Достигните 25-го уровня.', icon: '🌟',
    check: (character) => character.level >= 25,
  },
   {
    id: 'level_50', name: 'Миф', description: 'Достигните 50-го уровня.', icon: '🌌',
    check: (character) => character.level >= 50,
  },
  {
    id: 'first_task', name: 'Первый шаг', description: 'Выполните свою первую задачу.', icon: '✅',
    check: (character, tasks) => tasks.some(t => t.completedDates && t.completedDates.length > 0),
  },
  {
    id: 'ten_tasks', name: 'Работяга', description: 'Выполните 10 задач.', icon: '🔟',
    check: (character, tasks) => tasks.reduce((acc, t) => acc + (t.completedDates?.length || 0), 0) >= 10,
  },
  {
    id: 'hundred_tasks', name: 'Терминатор Задач', description: 'Выполните 100 задач.', icon: '💯',
    check: (character, tasks) => tasks.reduce((acc, t) => acc + (t.completedDates?.length || 0), 0) >= 100,
  },
   {
    id: 'five_hundred_tasks', name: 'Машина Продуктивности', description: 'Выполните 500 задач.', icon: '🤖',
    check: (character, tasks) => tasks.reduce((acc, t) => acc + (t.completedDates?.length || 0), 0) >= 500,
  },
  {
    id: 'first_hour', name: 'Сфокусированный', description: 'Отследите свой первый час.', icon: '⏳',
    check: (character, tasks, sessions) => sessions.reduce((acc, s) => acc + (s.end.getTime() - s.start.getTime()), 0) >= 3600000,
  },
  {
    id: 'ten_hours', name: 'Мастер времени', description: 'Отследите 10 часов.', icon: '⌛',
    check: (character, tasks, sessions) => sessions.reduce((acc, s) => acc + (s.end.getTime() - s.start.getTime()), 0) >= 36000000,
  },
  {
    id: 'hundred_hours', name: 'Повелитель Времени', description: 'Отследите 100 часов.', icon: '👑',
    check: (character, tasks, sessions) => sessions.reduce((acc, s) => acc + (s.end.getTime() - s.start.getTime()), 0) >= 360000000,
  },
  {
    id: 'five_hundred_hours', name: 'Хрономант', description: 'Отследите 500 часов.', icon: '🌀',
    check: (character, tasks, sessions) => sessions.reduce((acc, s) => acc + (s.end.getTime() - s.start.getTime()), 0) >= 1800000000,
  },
  {
    id: 'week_planner', name: 'Планировщик', description: 'Запланируйте задачи на 7 дней недели.', icon: '🗓️',
    check: (character, tasks) => {
      const plannedDays = new Set(tasks.filter(t => t.status === 'active' && !t.recurrence).map(t => t.day));
      return plannedDays.size >= 7;
    },
  },
  {
    id: 'high_priority_focus', name: 'Приоритет', description: 'Выполните 5 задач с высоким приоритетом.', icon: '🔴',
    check: (character, tasks) => {
       const highPriorityTasks = tasks.filter(t => t.priority === 'Высокий');
       const completedCount = highPriorityTasks.reduce((acc, t) => acc + (t.completedDates?.length || 0), 0);
       return completedCount >= 5;
    },
  },
   {
    id: 'seven_day_streak', name: 'Марафонец', description: 'Выполняйте хотя бы одну задачу 7 дней подряд.', icon: '🔥',
    check: (character, tasks) => {
        const completionDates = new Set<string>();
        tasks.forEach(task => {
            if (task.completedDates) {
                task.completedDates.forEach(date => completionDates.add(date));
            }
        });

        if (completionDates.size < 7) return false;

        const sortedDates = Array.from(completionDates).sort();
        
        for(let i = 0; i <= sortedDates.length - 7; i++) {
            let isStreak = true;
            for (let j = 1; j < 7; j++) {
                const currentDate = new Date(sortedDates[i+j-1]);
                const nextDate = new Date(sortedDates[i+j]);
                const diffTime = nextDate.getTime() - currentDate.getTime();
                const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
                if (diffDays !== 1) {
                    isStreak = false;
                    break;
                }
            }
            if (isStreak) return true;
        }

        return false;
    }
  },
   {
    id: 'pomodoro_master', name: 'Мастер Pomodoro', description: 'Завершите 50 циклов Pomodoro.', icon: '🍅',
    check: (character) => (character.pomodoroCyclesCompleted || 0) >= 50
  },
   {
    id: 'pomodoro_grandmaster', name: 'Гроссмейстер Pomodoro', description: 'Завершите 150 циклов Pomodoro.', icon: '👑',
    check: (character) => (character.pomodoroCyclesCompleted || 0) >= 150,
  },
  {
    id: 'productivity_marathon', name: 'Марафон Продуктивности', description: 'Отследите более 8 часов за один день.', icon: '🏃‍♂️',
    check: (character, tasks, sessions) => {
        const dailyTotals = sessions.reduce((acc, s) => {
            acc[s.date] = (acc[s.date] || 0) + (s.end.getTime() - s.start.getTime());
            return acc;
        }, {} as {[key: string]: number});
        
        return Object.values(dailyTotals).some(total => total >= 8 * 60 * 60 * 1000);
    }
  },
  {
    id: 'diversified_tracker', name: 'Разносторонний', description: 'Отследите время как минимум в 5 разных категориях.', icon: '🌈',
    check: (character, tasks, sessions) => new Set(sessions.map(s => s.name)).size >= 5,
  },
];


export const DAILY_QUESTS_POOL: Omit<IDailyQuest, 'progress' | 'completed'>[] = [
    { id: 'complete_3_tasks', description: 'Выполните 3 задачи', type: 'complete_tasks', goal: 3, reward: 25, goldReward: 10 },
    { id: 'complete_5_tasks', description: 'Выполните 5 задач', type: 'complete_tasks', goal: 5, reward: 50, goldReward: 25 },
    { id: 'track_60_min', description: 'Отследите 60 минут времени', type: 'track_time', goal: 60, reward: 30, goldReward: 15 },
    { id: 'track_120_min', description: 'Отследите 2 часа времени', type: 'track_time', goal: 120, reward: 60, goldReward: 30 },
    { id: 'complete_1_high_task', description: 'Выполните 1 задачу с высоким приоритетом', type: 'complete_tasks', goal: 1, reward: 20, goldReward: 10 },
];

export const DAILY_QUEST_REROLL_COST = 50; // Gold cost to reroll quests