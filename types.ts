





export type Page = 'tasks' | 'tracker' | 'reports' | 'settings' | 'progress' | 'calendar' | 'habits';

export type Priority = 'Высокий' | 'Средний' | 'Низкий';

export interface IRecurrenceRule {
  frequency: 'daily' | 'weekly';
  days: string[]; // For 'weekly', list of days like ['Понедельник', 'Среда']. For 'daily', it's ignored.
}

export interface ITask {
  id: number;
  name: string;
  priority: Priority;
  status: 'active' | 'archive';
  day?: string;
  weekOffset?: number;
  priorityGroup?: Priority;
  completedDates?: string[]; // YYY-MM-DD
  recurrence?: IRecurrenceRule;
}

export interface IGoal {
  id: number;
  name: string;
  weekOffset: number;
}

export interface ICategory {
  id: string;
  name:string;
  icon: string;
  color: string;
  dailyGoalMinutes?: number; // Changed from dailyGoalHours to minutes
}

export interface ISession {
  name: string;
  start: Date;
  end: Date;
  date: string; // YYYY-MM-DD
}

export interface ICurrentTask {
  id: number;
  name: string;
}

export interface PomodoroSettings {
    work: number;
    shortBreak: number;
    longBreak: number;
}

export interface IAppSettings {
    weekStartDay: 'Monday' | 'Sunday';
    accentColor: string; // This is now a theme ID
    disableDeleteConfirmations: boolean;
    defaultTaskPriority: Priority;
    enableGamification: boolean;
    theme: 'dark';
    showSecondsInTracker: boolean;
    enableWeeklyBoss: boolean;
    autoStartPomodoroBreaks: boolean;
    autoStartPomodoroWork: boolean;
    defaultPage: Page;
    compactTasks: boolean;
}

export interface IEvent {
  id: string;
  timestamp: string; // ISO string
  icon: string;
  text: string;
}

export type ItemType = 'weapon' | 'armor' | 'trinket';
export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic';

// --- NEW FLEXIBLE BONUS SYSTEM ---
export interface ITaskXpBonus { type: 'task_xp_boost'; value: number; } // percentage
export interface ITimeXpBonus { type: 'time_xp_boost'; value: number; } // percentage
export interface IGoldGainBonus { type: 'gold_gain_boost'; value: number; } // percentage
export interface IQuestRewardBonus { type: 'quest_reward_boost'; value: number; } // percentage
export interface IHighPriorityTaskGoldBonus { type: 'high_priority_gold'; value: number; } // flat gold amount

export type ItemBonus = ITaskXpBonus | ITimeXpBonus | IGoldGainBonus | IQuestRewardBonus | IHighPriorityTaskGoldBonus;


export interface IItem {
    id: string;
    name: string;
    description: string;
    icon: string;
    type: ItemType;
    cost: number;
    bonus: ItemBonus;
    rarity: ItemRarity;
    source: 'shop' | 'boss_drop';
}

export interface IEquipment {
    weapon: string | null;
    armor: string | null;
    trinket: string | null;
}

// --- NEW TALENT TREE SYSTEM ---
export type TalentBranch = 'discipline' | 'focus' | 'perseverance';

export interface ITalent {
    id: string;
    name: string;
    description: string;
    branch: TalentBranch;
    icon: string;
    cost: number;
    requiredLevel: number;
    dependencies: string[]; // array of talent IDs
    effect: {
        type: 'task_xp_boost' | 'time_xp_boost' | 'gold_gain_boost' | 'quest_reward_boost' | 'reduce_xp_to_next_level' | 'high_priority_gold';
        value: number; // percentage or flat value
    };
}

// --- NEW WEEKLY CHALLENGE SYSTEM ---
export interface IWeeklyChallenge {
    id: string;
    name: string;
    description: string;
    icon: string;
    maxHp: number;
    lootTable: {
        guaranteed: { gold: [number, number]; xp: [number, number]; }; // min-max range
        items: { id: string; chance: number; }[]; // item ID and drop chance (0-1)
    };
}

export interface IWeeklyChallengeState {
    weekId: string; // e.g., "2024-30"
    challengeId: string | null;
    currentHp: number;
    isCompleted: boolean;
    rewardClaimed: boolean;
}

// --- UPDATED CHARACTER INTERFACE ---
export interface ICharacter {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  unlockedAchievements: string[];
  pomodoroCyclesCompleted: number;
  eventLog: IEvent[];
  gold: number;
  inventory: string[]; // Array of item IDs
  equipment: IEquipment;
  talentPoints: number;
  unlockedTalents: string[];
  weeklyChallengeState: IWeeklyChallengeState;
  dailyQuestRerolls: number; // Number of rerolls done today
  unlockedThemes: string[];
}

export interface IAchievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  check: (character: ICharacter, tasks: ITask[], sessions: ISession[]) => boolean;
}

export type DailyQuestType = 'complete_tasks' | 'track_time';

export interface IDailyQuest {
    id: string;
    description: string;
    type: DailyQuestType;
    goal: number; // e.g., 3 (tasks) or 60 (minutes)
    progress: number;
    reward: number; // XP
    goldReward?: number;
    completed: boolean;
}

export interface IDailyQuestState {
    date: string | null;
    quests: IDailyQuest[];
}

// --- NEW FEATURES ---

export interface IHabit {
  id: string;
  name: string;
  icon: string;
  color: string;
  creationDate: string; // YYYY-MM-DD
  completedDates: string[]; // YYYY-MM-DD
}

export interface IJournalEntry {
    date: string; // YYYY-MM-DD
    text: string;
}

export interface ITheme {
    id: string;
    name: string;
    cost: number;
    isDefault: boolean;
    colors: {
        text: string;
        bg: string;
        border: string;
    };
}