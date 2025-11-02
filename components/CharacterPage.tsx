


import React, { useState, useMemo } from 'react';
// FIX: `IEvent` type was not imported, causing a build error.
import { ICharacter, IDailyQuest, ITask, ISession, IAppSettings, IItem, ItemType, ITalent, TalentBranch, IEvent, ITheme } from '../types';
import { CHARACTER_RANKS, ACHIEVEMENTS_LIST, DAYS_OF_WEEK, SHOP_ITEMS, TALENT_TREE, WEEKLY_CHALLENGES, APP_THEMES } from '../constants';
import { formatTime, formatDateToYYYYMMDD, formatRelativeDate } from '../utils/time';

interface ProgressPageProps {
  character: ICharacter;
  setCharacter: React.Dispatch<React.SetStateAction<ICharacter>>;
  dailyQuests: IDailyQuest[];
  tasks: ITask[];
  sessions: ISession[];
  settings: IAppSettings;
  onBuyTheme: (theme: ITheme) => void;
  theme: ITheme;
}

type ProgressTab = 'profile' | 'talents' | 'inventory_shop' | 'achievements';

const RARITY_COLORS: { [key in IItem['rarity']]: string } = {
    common: 'border-slate-400 dark:border-slate-500',
    uncommon: 'border-green-500',
    rare: 'border-blue-500',
    epic: 'border-purple-600',
};

const getWeekBoundaries = (offset: number, weekStartDay: 'Monday' | 'Sunday') => {
    const today = new Date();
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    date.setDate(date.getDate() + (offset * 7));

    const day = date.getDay(); // Sunday - 0, Monday - 1
    let diff;
    if (weekStartDay === 'Sunday') {
        diff = date.getDate() - day;
    } else { // Monday
        diff = date.getDate() - day + (day === 0 ? -6 : 1);
    }
    const start = new Date(date.setDate(diff));
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    
    return { start, end };
};


const ProgressPage: React.FC<ProgressPageProps> = ({ character, setCharacter, dailyQuests, tasks, sessions, settings, onBuyTheme, theme }) => {
  const [activeTab, setActiveTab] = useState<ProgressTab>('profile');
  const [visibleEventCount, setVisibleEventCount] = useState(20);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCharacter(prev => ({ ...prev, name: e.target.value }));
  };
  
  const handleUnlockTalent = (talent: ITalent) => {
    setCharacter(prev => {
        if (prev.talentPoints < talent.cost) return prev;
        if (prev.level < talent.requiredLevel) return prev;
        if (prev.unlockedTalents.includes(talent.id)) return prev;
        // Check dependencies
        for (const depId of talent.dependencies) {
            if (!prev.unlockedTalents.includes(depId)) return prev;
        }

        return {
            ...prev,
            talentPoints: prev.talentPoints - talent.cost,
            unlockedTalents: [...prev.unlockedTalents, talent.id],
        };
    });
  };

  const handleOpenBossChest = () => {
    setCharacter(prev => {
        if (!prev.weeklyChallengeState.isCompleted || prev.weeklyChallengeState.rewardClaimed) return prev;

        const boss = WEEKLY_CHALLENGES.find(c => c.id === prev.weeklyChallengeState.challengeId);
        if (!boss) return prev;

        const [minGold, maxGold] = boss.lootTable.guaranteed.gold;
        const [minXp, maxXp] = boss.lootTable.guaranteed.xp;
        const goldWon = Math.floor(Math.random() * (maxGold - minGold + 1)) + minGold;
        const xpWon = Math.floor(Math.random() * (maxXp - minXp + 1)) + minXp;

        const itemsWon: string[] = [];
        boss.lootTable.items.forEach(itemLoot => {
            if (Math.random() <= itemLoot.chance) {
                itemsWon.push(itemLoot.id);
            }
        });
        
        let logText = `Награда за босса: ${goldWon} G, ${xpWon} XP`;
        if (itemsWon.length > 0) {
            const itemNames = itemsWon.map(id => SHOP_ITEMS.find(i => i.id === id)?.name).join(', ');
            logText += ` и предметы: ${itemNames}!`;
        }

        const newEvent: IEvent = {
            id: `event-${Date.now()}`,
            timestamp: new Date().toISOString(),
            icon: '🎁',
            text: logText,
        };

        return {
            ...prev,
            gold: prev.gold + goldWon,
            xp: prev.xp + xpWon, // Note: This xp gain doesn't trigger leveling up in this isolated function
            inventory: [...new Set([...prev.inventory, ...itemsWon])], // Avoid duplicates
            eventLog: [newEvent, ...prev.eventLog],
            weeklyChallengeState: {
                ...prev.weeklyChallengeState,
                rewardClaimed: true,
            }
        };
    });
  }

  const handleBuyItem = (item: IItem) => {
      setCharacter(prev => {
          if ((prev.gold || 0) < item.cost) return prev;
          if (prev.inventory.includes(item.id)) return prev;
          return {
              ...prev,
              gold: prev.gold - item.cost,
              inventory: [...prev.inventory, item.id]
          }
      })
  }
  
  const handleEquipItem = (item: IItem) => {
      setCharacter(prev => {
          const newEquipment = { ...prev.equipment };
          newEquipment[item.type] = item.id;
          return { ...prev, equipment: newEquipment };
      })
  }

  const handleUnequipItem = (itemType: ItemType) => {
      setCharacter(prev => {
          const newEquipment = { ...prev.equipment };
          newEquipment[itemType] = null;
          return { ...prev, equipment: newEquipment };
      })
  }

  const detailedStats = React.useMemo(() => {
    // 1. Daily Streak
    const allCompletionDates = new Set<string>();
    tasks.forEach(t => t.completedDates?.forEach(d => allCompletionDates.add(d)));
    const sortedDates = Array.from(allCompletionDates).sort((a, b) => b.localeCompare(a)); // Sort YYYY-MM-DD strings descending
    
    let dailyStreak = 0;
    if (sortedDates.length > 0) {
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);
        
        const todayStr = formatDateToYYYYMMDD(today);
        const yesterdayStr = formatDateToYYYYMMDD(yesterday);

        // Streak must include today or yesterday to be current
        if (sortedDates[0] === todayStr || sortedDates[0] === yesterdayStr) {
            dailyStreak = 1;
            for (let i = 0; i < sortedDates.length - 1; i++) {
                const currentDateStr = sortedDates[i];
                const prevDateStr = sortedDates[i+1];

                const [cYear, cMonth, cDay] = currentDateStr.split('-').map(Number);
                const currentDate = new Date(cYear, cMonth - 1, cDay);

                const expectedPrevDate = new Date(currentDate);
                expectedPrevDate.setDate(currentDate.getDate() - 1);
                const expectedPrevDateStr = formatDateToYYYYMMDD(expectedPrevDate);

                if (prevDateStr === expectedPrevDateStr) {
                    dailyStreak++;
                } else {
                    break; // Streak is broken
                }
            }
        }
    }

    // 2. Weekly Comparison
    const currentWeek = getWeekBoundaries(0, settings.weekStartDay);
    const lastWeek = getWeekBoundaries(-1, settings.weekStartDay);

    const getStatsForWeek = (weekBounds: {start: Date, end: Date}) => {
        const weekStartStr = formatDateToYYYYMMDD(weekBounds.start);
        const weekEndStr = formatDateToYYYYMMDD(weekBounds.end);
        
        let tasksCompleted = 0;
        tasks.forEach(t => {
            t.completedDates?.forEach(d => {
                if (d >= weekStartStr && d <= weekEndStr) {
                    tasksCompleted++;
                }
            });
        });

        const timeTracked = sessions
            .filter(s => s.date >= weekStartStr && s.date <= weekEndStr)
            .reduce((total, s) => total + (s.end.getTime() - s.start.getTime()), 0);
        
        return { tasksCompleted, timeTracked };
    };
    
    const currentWeekStats = getStatsForWeek(currentWeek);
    const lastWeekStats = getStatsForWeek(lastWeek);

    // 3. All-Time Bests
    const tasksByDay: { [key: string]: number } = {};
    tasks.forEach(t => {
        t.completedDates?.forEach(d => {
            tasksByDay[d] = (tasksByDay[d] || 0) + 1;
        });
    });
    const mostTasksInADay = Object.keys(tasksByDay).length > 0
        ? Object.entries(tasksByDay).sort((a, b) => b[1] - a[1])[0]
        : null;

    const timeByDay: { [key: string]: number } = {};
    sessions.forEach(s => {
        timeByDay[s.date] = (timeByDay[s.date] || 0) + (s.end.getTime() - s.start.getTime());
    });
    const mostTimeInADay = Object.keys(timeByDay).length > 0
        ? Object.entries(timeByDay).sort((a, b) => b[1] - a[1])[0]
        : null;

    const longestSession = sessions.length > 0 
        ? sessions.reduce((max, s) => (s.end.getTime() - s.start.getTime()) > (max.end.getTime() - max.start.getTime()) ? s : max, sessions[0])
        : null;

    return {
        dailyStreak,
        currentWeekStats,
        lastWeekStats,
        mostTasksInADay,
        mostTimeInADay,
        longestSession
    };
}, [tasks, sessions, settings.weekStartDay]);
  
  const xpPercentage = character.xpToNextLevel > 0 ? (character.xp / character.xpToNextLevel) * 100 : 0;
  
  const getCurrentRank = (level: number) => {
    let currentRank = CHARACTER_RANKS[0];
    for (const rank of CHARACTER_RANKS) {
        if (level >= rank.level) {
            currentRank = rank;
        } else {
            break;
        }
    }
    return currentRank;
  };

  const currentRank = getCurrentRank(character.level);

  // Weekly Boss
  const weeklyBoss = useMemo(() => {
    return WEEKLY_CHALLENGES.find(c => c.id === character.weeklyChallengeState.challengeId);
  }, [character.weeklyChallengeState.challengeId]);
  const bossHpPercentage = weeklyBoss ? (character.weeklyChallengeState.currentHp / weeklyBoss.maxHp) * 100 : 0;
  
  const taskDiff = detailedStats.currentWeekStats.tasksCompleted - detailedStats.lastWeekStats.tasksCompleted;
  const timeDiff = detailedStats.currentWeekStats.timeTracked - detailedStats.lastWeekStats.timeTracked;


  const renderTabContent = () => {
    switch (activeTab) {
        case 'profile':
            return (
                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* --- LEFT COLUMN --- */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Character Profile */}
                        <div className={`p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl flex flex-col items-center space-y-4 border-t-4 ${currentRank.theme.border}`}>
                          <div className="text-8xl">{currentRank.icon}</div>
                          <input 
                            type="text" 
                            value={character.name} 
                            onChange={handleNameChange}
                            className={`text-2xl font-bold text-center bg-transparent border-b-2 border-slate-300 dark:border-slate-600 focus:outline-none w-full focus:${currentRank.theme.border}`}
                          />
                          <div className={`text-lg font-semibold ${currentRank.theme.text}`}>{currentRank.title} (Уровень: {character.level})</div>
                          
                          {/* XP Bar */}
                          <div className="w-full">
                            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                              <span>XP</span>
                              <span>{Math.floor(character.xp)} / {Math.floor(character.xpToNextLevel)}</span>
                            </div>
                            <div className="w-full bg-slate-300 dark:bg-slate-700 rounded-full h-4">
                              <div 
                                className="bg-gradient-to-r from-yellow-500 to-orange-500 h-4 rounded-full transition-all duration-500" 
                                style={{ width: `${xpPercentage}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Weekly Challenge */}
                        {settings.enableWeeklyBoss && weeklyBoss && (
                             <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl space-y-4">
                                <h2 className="text-2xl font-semibold border-b border-slate-300 dark:border-slate-700 pb-2">Еженедельный босс</h2>
                                <div className="text-center">
                                    <div className="text-6xl">{weeklyBoss.icon}</div>
                                    <p className="font-bold text-xl">{weeklyBoss.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{weeklyBoss.description}</p>
                                </div>
                                <div className="w-full">
                                    <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                                        <span>Здоровье</span>
                                        <span>{character.weeklyChallengeState.currentHp} / {weeklyBoss.maxHp}</span>
                                    </div>
                                    <div className="w-full bg-slate-300 dark:bg-slate-700 rounded-full h-4">
                                    <div 
                                        className="bg-gradient-to-r from-red-600 to-orange-600 h-4 rounded-full transition-all duration-500" 
                                        style={{ width: `${bossHpPercentage}%` }}
                                    ></div>
                                    </div>
                                </div>
                                {character.weeklyChallengeState.isCompleted && (
                                    <button
                                        onClick={handleOpenBossChest}
                                        disabled={character.weeklyChallengeState.rewardClaimed}
                                        className="w-full mt-2 px-4 py-2 bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-600 transition disabled:bg-slate-500 disabled:cursor-not-allowed"
                                    >
                                        {character.weeklyChallengeState.rewardClaimed ? 'Награда получена' : 'Открыть сундук с сокровищами!'}
                                    </button>
                                )}
                             </div>
                        )}

                        {/* Daily Quests */}
                        <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl space-y-4">
                             <h2 className="text-2xl font-semibold border-b border-slate-300 dark:border-slate-700 pb-2">Ежедневные задания</h2>
                             {dailyQuests.map(quest => {
                                 const questProgress = quest.goal > 0 ? (quest.progress / quest.goal) * 100 : 0;
                                 return (
                                    <div key={quest.id} className={`p-3 rounded-lg ${quest.completed ? 'bg-green-100 dark:bg-green-900/50' : 'bg-slate-200 dark:bg-slate-700'}`}>
                                        <div className="flex justify-between items-center text-sm mb-1">
                                            <p className={quest.completed ? 'line-through text-slate-500' : ''}>{quest.description}</p>
                                            <p className="font-bold text-yellow-600 dark:text-yellow-400">+{quest.reward} XP {quest.goldReward && `+${quest.goldReward} G`}</p>
                                        </div>
                                         <div className="w-full bg-slate-300 dark:bg-slate-600 rounded-full h-2.5">
                                            <div className="bg-blue-600 h-2.5 rounded-full" style={{width: `${questProgress}%`}}></div>
                                        </div>
                                    </div>
                                 )
                             })}
                        </div>
                    </div>

                    {/* --- RIGHT COLUMN --- */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Statistics Section */}
                         <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
                            <h2 className="text-2xl font-semibold pb-2 mb-4 border-b border-slate-300 dark:border-slate-700">🚀 Рекорды и Статистика</h2>
                            <div className="space-y-6">
                                {/* Records and Streaks */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="p-4 bg-slate-200 dark:bg-slate-700 rounded-lg flex flex-col items-center justify-center text-center">
                                        <span className="text-4xl">🔥</span>
                                        <p className="text-3xl font-bold">{detailedStats.dailyStreak}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Дней подряд</p>
                                    </div>
                                    <div className="p-4 bg-slate-200 dark:bg-slate-700 rounded-lg">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Задачи на этой неделе</p>
                                        <p className="text-2xl font-bold">{detailedStats.currentWeekStats.tasksCompleted}</p>
                                        <p className={`text-xs font-semibold ${taskDiff >= 0 ? 'text-green-500' : 'text-red-500'}`}>{taskDiff >= 0 ? '+' : ''}{taskDiff} vs прошлая</p>
                                    </div>
                                    <div className="p-4 bg-slate-200 dark:bg-slate-700 rounded-lg">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Время на этой неделе</p>
                                        <p className="text-2xl font-bold">{formatTime(detailedStats.currentWeekStats.timeTracked, settings.showSecondsInTracker)}</p>
                                        <p className={`text-xs font-semibold ${timeDiff >= 0 ? 'text-green-500' : 'text-red-500'}`}>{timeDiff >= 0 ? '+' : ''}{formatTime(timeDiff, settings.showSecondsInTracker)} vs прошлая</p>
                                    </div>
                                </div>
                                {/* All-Time Bests */}
                                <div className="space-y-2 text-sm">
                                    <h3 className="font-semibold">Личные рекорды:</h3>
                                    <div className="p-3 bg-slate-200 dark:bg-slate-700 rounded-lg"><p>📈 <strong>Рекорд задач:</strong> {detailedStats.mostTasksInADay ? `${detailedStats.mostTasksInADay[1]} (${new Date(detailedStats.mostTasksInADay[0]).toLocaleDateString('ru-RU')})` : 'Нет данных'}</p></div>
                                    <div className="p-3 bg-slate-200 dark:bg-slate-700 rounded-lg"><p>🕒 <strong>Рекорд времени:</strong> {detailedStats.mostTimeInADay ? `${formatTime(detailedStats.mostTimeInADay[1], settings.showSecondsInTracker)} (${new Date(detailedStats.mostTimeInADay[0]).toLocaleDateString('ru-RU')})` : 'Нет данных'}</p></div>
                                    <div className="p-3 bg-slate-200 dark:bg-slate-700 rounded-lg"><p>🥇 <strong>Самая долгая сессия:</strong> {detailedStats.longestSession ? `${formatTime(detailedStats.longestSession.end.getTime() - detailedStats.longestSession.start.getTime(), settings.showSecondsInTracker)} (${detailedStats.longestSession.name})` : 'Нет данных'}</p></div>
                                </div>
                            </div>
                        </div>

                        {/* Event Log Card */}
                        <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
                          <h2 className="text-2xl font-semibold pb-2 border-b border-slate-300 dark:border-slate-700">📜 Журнал событий</h2>
                          <div className="space-y-3 max-h-96 overflow-y-auto pr-2 mt-4">
                              {character.eventLog && character.eventLog.length > 0 ? (
                                  character.eventLog.slice(0, visibleEventCount).map(event => (
                                      <div key={event.id} className="flex items-start space-x-3 text-sm p-2 bg-slate-200 dark:bg-slate-700/80 rounded-lg">
                                          <div className="text-lg pt-0.5">{event.icon}</div>
                                          <div className="flex-grow"><p className="text-slate-800 dark:text-slate-200">{event.text}</p></div>
                                          <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap pt-1">{formatRelativeDate(event.timestamp)}</div>
                                      </div>
                                  ))
                              ) : (
                                  <p className="text-slate-500 dark:text-slate-400 text-center py-4">Здесь будут отображаться ваши последние достижения и события.</p>
                              )}
                          </div>
                          {character.eventLog.length > visibleEventCount && (
                            <button onClick={() => setVisibleEventCount(c => c + 20)} className="w-full mt-4 px-4 py-2 text-sm bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-lg">
                                Загрузить еще
                            </button>
                          )}
                        </div>
                    </div>
                  </div>
            );
        case 'talents':
            return (
                 <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-300 dark:border-slate-700 pb-2">
                        <h2 className="text-2xl font-semibold">Дерево Талантов</h2>
                        <div className="px-4 py-2 bg-purple-400/20 dark:bg-purple-400/10 border border-purple-500 rounded-lg font-bold text-purple-600 dark:text-purple-400">
                            🌟 Очки талантов: {character.talentPoints}
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {(['discipline', 'focus', 'perseverance'] as TalentBranch[]).map(branch => {
                            const branchInfo = {
                                discipline: { name: 'Воин', color: 'text-red-500' },
                                focus: { name: 'Аналитик', color: 'text-blue-500' },
                                perseverance: { name: 'Следопыт', color: 'text-green-500' }
                            };
                            return (
                                <div key={branch} className="p-4 bg-slate-200 dark:bg-slate-900 rounded-lg space-y-3">
                                    <h3 className={`text-xl font-bold ${branchInfo[branch].color}`}>{branchInfo[branch].name}</h3>
                                    <div className="space-y-2">
                                        {TALENT_TREE[branch].map(talent => {
                                            const isUnlocked = character.unlockedTalents.includes(talent.id);
                                            const canUnlock = character.talentPoints >= talent.cost && character.level >= talent.requiredLevel && talent.dependencies.every(dep => character.unlockedTalents.includes(dep));
                                            return (
                                                <div key={talent.id} className={`p-3 rounded-lg transition ${isUnlocked ? 'bg-yellow-200 dark:bg-yellow-800/50' : 'bg-slate-300 dark:bg-slate-800'}`}>
                                                    <div className="flex items-start space-x-3">
                                                        <div className="text-3xl mt-1">{talent.icon}</div>
                                                        <div className="flex-grow">
                                                            <p className="font-bold">{talent.name}</p>
                                                            <p className="text-xs text-slate-500 dark:text-slate-400">{talent.description}</p>
                                                            <p className="text-xs mt-1">
                                                                <span className="font-semibold">Требуется:</span> Уровень {talent.requiredLevel}, {talent.cost} очко(в)
                                                            </p>
                                                        </div>
                                                        {!isUnlocked && (
                                                            <button onClick={() => handleUnlockTalent(talent)} disabled={!canUnlock} className="px-3 py-1 text-sm bg-green-600 text-white rounded-full hover:bg-green-700 disabled:bg-slate-500 disabled:cursor-not-allowed">
                                                                +
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                 </div>
            );
        case 'inventory_shop':
            return (
                <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl space-y-6">
                    <div className="flex justify-end">
                        <div className="px-4 py-2 bg-yellow-400/20 dark:bg-yellow-400/10 border border-yellow-500 rounded-lg font-bold text-yellow-600 dark:text-yellow-400">
                            💰 {character.gold || 0} G
                        </div>
                    </div>
                    {/* Equipment Section */}
                    <div>
                        <h3 className="text-xl font-semibold mb-3 border-b border-slate-300 dark:border-slate-700 pb-2">🛡️ Экипировка</h3>
                        <div className="grid grid-cols-3 gap-4">
                            {(['weapon', 'armor', 'trinket'] as ItemType[]).map(type => {
                                const itemId = character.equipment[type];
                                const item = SHOP_ITEMS.find(i => i.id === itemId);
                                return (
                                    <div key={type} className={`p-3 bg-slate-200 dark:bg-slate-900 rounded-lg flex items-center space-x-3 min-h-[70px] border-2 ${item ? RARITY_COLORS[item.rarity] : 'border-transparent'}`}>
                                        {item ? (
                                            <>
                                                <div className="text-3xl">{item.icon}</div>
                                                <div className="flex-grow">
                                                    <p className="font-bold text-sm">{item.name}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
                                                </div>
                                                <button onClick={() => handleUnequipItem(type)} className="text-red-500 hover:text-red-400 text-xs">Снять</button>
                                            </>
                                        ) : (
                                            <div className="w-full text-center text-slate-500 dark:text-slate-400 text-sm">
                                                <p className="capitalize">{type}</p>
                                                <p>Пусто</p>
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                     {/* Inventory Section */}
                    <div>
                        <h3 className="text-xl font-semibold mb-3 border-b border-slate-300 dark:border-slate-700 pb-2">🎒 Инвентарь</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {character.inventory.length > 0 ? character.inventory.map(itemId => {
                                const item = SHOP_ITEMS.find(i => i.id === itemId);
                                if (!item) return null;
                                const isEquipped = Object.values(character.equipment).includes(item.id);
                                return (
                                    <div key={item.id} className={`p-3 bg-slate-200 dark:bg-slate-900 rounded-lg text-center flex flex-col justify-between border-2 ${RARITY_COLORS[item.rarity]}`}>
                                        <div className="text-4xl mb-1">{item.icon}</div>
                                        <p className="font-semibold text-sm">{item.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{item.description}</p>
                                        <button onClick={() => handleEquipItem(item)} disabled={isEquipped} className="w-full mt-auto px-2 py-1 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-slate-500">
                                            {isEquipped ? 'Экипировано' : 'Экипировать'}
                                        </button>
                                    </div>
                                )
                            }) : <p className="col-span-full text-center text-slate-500 dark:text-slate-400">Ваш инвентарь пуст.</p>}
                        </div>
                    </div>
                     {/* Shop Section */}
                    <div>
                        <h3 className="text-xl font-semibold mb-3 border-b border-slate-300 dark:border-slate-700 pb-2">🏪 Магазин Предметов</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {SHOP_ITEMS.filter(i => i.source === 'shop').map(item => {
                                const owned = character.inventory.includes(item.id);
                                const canAfford = (character.gold || 0) >= item.cost;
                                return (
                                    <div key={item.id} className={`p-3 bg-slate-200 dark:bg-slate-900 rounded-lg text-center flex flex-col justify-between border-2 ${RARITY_COLORS[item.rarity]}`}>
                                        <div>
                                            <div className="text-4xl mb-1">{item.icon}</div>
                                            <p className="font-semibold text-sm">{item.name}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{item.description}</p>
                                        </div>
                                        <button onClick={() => handleBuyItem(item)} disabled={owned || !canAfford} className="w-full mt-auto px-2 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-500">
                                            {owned ? 'Куплено' : `Купить (${item.cost} G)`}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                     {/* Themes Section */}
                    <div>
                        <h3 className="text-xl font-semibold mb-3 border-b border-slate-300 dark:border-slate-700 pb-2">🎨 Темы Оформления</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {APP_THEMES.filter(t => !t.isDefault).map(themeItem => {
                                const owned = character.unlockedThemes.includes(themeItem.id);
                                const canAfford = character.gold >= themeItem.cost;
                                return (
                                    <div key={themeItem.id} className="p-3 bg-slate-200 dark:bg-slate-900 rounded-lg text-center flex flex-col justify-between border-2 border-slate-400">
                                        <div>
                                            <div className={`w-16 h-10 rounded-md mx-auto mb-2 ${themeItem.colors.bg}`}></div>
                                            <p className="font-semibold text-sm">{themeItem.name}</p>
                                        </div>
                                        <button onClick={() => onBuyTheme(themeItem)} disabled={owned || !canAfford} className="w-full mt-auto px-2 py-1 text-xs bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-slate-500">
                                            {owned ? 'Куплено' : `Купить (${themeItem.cost} G)`}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            );
        case 'achievements':
            return (
                <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
                    <h2 className="text-2xl font-semibold border-b border-slate-300 dark:border-slate-700 pb-2 mb-4">Достижения</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {ACHIEVEMENTS_LIST.map(achievement => {
                        const isUnlocked = character.unlockedAchievements.includes(achievement.id);
                        return (
                          <div 
                            key={achievement.id} 
                            className={`p-3 bg-slate-200 dark:bg-slate-900 rounded-lg flex flex-col items-center justify-center text-center transition-all duration-300 aspect-square ${isUnlocked ? 'border-2 border-yellow-500' : 'opacity-50'}`}
                            title={isUnlocked ? `${achievement.name}: ${achievement.description}` : `(Заблокировано) ${achievement.description}`}
                          >
                            <div className={`text-4xl mb-1 ${!isUnlocked ? 'grayscale' : ''}`}>{achievement.icon}</div>
                            <p className={`text-xs font-semibold ${isUnlocked ? 'text-yellow-500 dark:text-yellow-400' : 'text-slate-500 dark:text-slate-400'}`}>
                              {achievement.name}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                </div>
            )
    }
  }


  return (
    <div>
      <h1 className={`text-3xl font-bold mb-4 ${theme.colors.text}`}>🏆 Ваш Прогресс</h1>
      <div className="mb-4 flex space-x-1 bg-slate-200 dark:bg-slate-700 p-1 rounded-xl">
          <button onClick={() => setActiveTab('profile')} className={`px-4 py-2 text-sm font-semibold rounded-lg flex-grow transition ${activeTab === 'profile' ? 'bg-white dark:bg-slate-800 shadow' : 'hover:bg-slate-300 dark:hover:bg-slate-600'}`}>Профиль</button>
          <button onClick={() => setActiveTab('talents')} className={`px-4 py-2 text-sm font-semibold rounded-lg flex-grow transition ${activeTab === 'talents' ? 'bg-white dark:bg-slate-800 shadow' : 'hover:bg-slate-300 dark:hover:bg-slate-600'}`}>Таланты</button>
          <button onClick={() => setActiveTab('inventory_shop')} className={`px-4 py-2 text-sm font-semibold rounded-lg flex-grow transition ${activeTab === 'inventory_shop' ? 'bg-white dark:bg-slate-800 shadow' : 'hover:bg-slate-300 dark:hover:bg-slate-600'}`}>Экипировка и Магазин</button>
          <button onClick={() => setActiveTab('achievements')} className={`px-4 py-2 text-sm font-semibold rounded-lg flex-grow transition ${activeTab === 'achievements' ? 'bg-white dark:bg-slate-800 shadow' : 'hover:bg-slate-300 dark:hover:bg-slate-600'}`}>Достижения</button>
      </div>
      
      {renderTabContent()}

    </div>
  );
};

export default ProgressPage;