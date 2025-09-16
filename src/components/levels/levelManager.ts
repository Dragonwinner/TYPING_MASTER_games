export interface LevelConfig {
  levelNumber: number;
  name: string;
  enemySpawnRate: number; // milliseconds between spawns
  enemySpeed: number;
  maxEnemies: number;
  enemyTypes: string[];
  targetScore: number; // score needed to complete level
  timeLimit?: number; // optional time limit in seconds
  specialFeatures?: string[];
}

export class LevelManager {
  private static levels: LevelConfig[] = [
    // Beginner Levels (1-5)
    {
      levelNumber: 1,
      name: "First Shot",
      enemySpawnRate: 3000,
      enemySpeed: 50,
      maxEnemies: 3,
      enemyTypes: ["bee"],
      targetScore: 500,
      specialFeatures: ["tutorial"]
    },
    {
      levelNumber: 2,
      name: "Getting Warmed Up",
      enemySpawnRate: 2500,
      enemySpeed: 75,
      maxEnemies: 4,
      enemyTypes: ["bee"],
      targetScore: 800
    },
    {
      levelNumber: 3,
      name: "Steady Aim",
      enemySpawnRate: 2200,
      enemySpeed: 100,
      maxEnemies: 5,
      enemyTypes: ["bee"],
      targetScore: 1200
    },
    {
      levelNumber: 4,
      name: "Multiple Targets",
      enemySpawnRate: 2000,
      enemySpeed: 100,
      maxEnemies: 6,
      enemyTypes: ["bee"],
      targetScore: 1500
    },
    {
      levelNumber: 5,
      name: "Speed Test",
      enemySpawnRate: 1800,
      enemySpeed: 125,
      maxEnemies: 6,
      enemyTypes: ["bee"],
      targetScore: 2000
    },

    // Intermediate Levels (6-10)
    {
      levelNumber: 6,
      name: "Moving Targets",
      enemySpawnRate: 1600,
      enemySpeed: 150,
      maxEnemies: 7,
      enemyTypes: ["bee"],
      targetScore: 2500
    },
    {
      levelNumber: 7,
      name: "Rapid Fire",
      enemySpawnRate: 1400,
      enemySpeed: 150,
      maxEnemies: 8,
      enemyTypes: ["bee"],
      targetScore: 3000
    },
    {
      levelNumber: 8,
      name: "Precision Required",
      enemySpawnRate: 1500,
      enemySpeed: 175,
      maxEnemies: 7,
      enemyTypes: ["bee"],
      targetScore: 3500,
      timeLimit: 120
    },
    {
      levelNumber: 9,
      name: "Swarm Attack",
      enemySpawnRate: 1200,
      enemySpeed: 150,
      maxEnemies: 10,
      enemyTypes: ["bee"],
      targetScore: 4000
    },
    {
      levelNumber: 10,
      name: "Elite Training",
      enemySpawnRate: 1000,
      enemySpeed: 200,
      maxEnemies: 8,
      enemyTypes: ["bee"],
      targetScore: 4500,
      timeLimit: 150
    },

    // Advanced Levels (11-15)
    {
      levelNumber: 11,
      name: "Speed Demon",
      enemySpawnRate: 900,
      enemySpeed: 225,
      maxEnemies: 9,
      enemyTypes: ["bee"],
      targetScore: 5000,
      timeLimit: 120
    },
    {
      levelNumber: 12,
      name: "Chaos Mode",
      enemySpawnRate: 800,
      enemySpeed: 200,
      maxEnemies: 12,
      enemyTypes: ["bee"],
      targetScore: 6000
    },
    {
      levelNumber: 13,
      name: "Lightning Reflexes",
      enemySpawnRate: 700,
      enemySpeed: 250,
      maxEnemies: 10,
      enemyTypes: ["bee"],
      targetScore: 7000,
      timeLimit: 100
    },
    {
      levelNumber: 14,
      name: "Overwhelming Force",
      enemySpawnRate: 600,
      enemySpeed: 225,
      maxEnemies: 15,
      enemyTypes: ["bee"],
      targetScore: 8000
    },
    {
      levelNumber: 15,
      name: "Master Class",
      enemySpawnRate: 500,
      enemySpeed: 275,
      maxEnemies: 12,
      enemyTypes: ["bee"],
      targetScore: 9000,
      timeLimit: 120
    },

    // Expert Levels (16-20)
    {
      levelNumber: 16,
      name: "Nightmare Mode",
      enemySpawnRate: 450,
      enemySpeed: 300,
      maxEnemies: 14,
      enemyTypes: ["bee"],
      targetScore: 10000,
      timeLimit: 90
    },
    {
      levelNumber: 17,
      name: "Bullet Hell",
      enemySpawnRate: 400,
      enemySpeed: 275,
      maxEnemies: 18,
      enemyTypes: ["bee"],
      targetScore: 12000
    },
    {
      levelNumber: 18,
      name: "Impossible Odds",
      enemySpawnRate: 350,
      enemySpeed: 325,
      maxEnemies: 15,
      enemyTypes: ["bee"],
      targetScore: 14000,
      timeLimit: 80
    },
    {
      levelNumber: 19,
      name: "Legendary",
      enemySpawnRate: 300,
      enemySpeed: 350,
      maxEnemies: 20,
      enemyTypes: ["bee"],
      targetScore: 16000,
      timeLimit: 100
    },
    {
      levelNumber: 20,
      name: "Ultimate Challenge",
      enemySpawnRate: 250,
      enemySpeed: 400,
      maxEnemies: 25,
      enemyTypes: ["bee"],
      targetScore: 20000,
      timeLimit: 120,
      specialFeatures: ["boss_mode"]
    }
  ];

  public static getLevelConfig(levelNumber: number): LevelConfig | null {
    return this.levels.find(level => level.levelNumber === levelNumber) || null;
  }

  public static getAllLevels(): LevelConfig[] {
    return [...this.levels];
  }

  public static getMaxLevel(): number {
    return this.levels.length;
  }

  public static getLevelName(levelNumber: number): string {
    const config = this.getLevelConfig(levelNumber);
    return config ? config.name : `Level ${levelNumber}`;
  }

  public static isLevelCompleted(levelNumber: number, currentScore: number): boolean {
    const config = this.getLevelConfig(levelNumber);
    return config ? currentScore >= config.targetScore : false;
  }

  public static getLevelProgress(levelNumber: number, currentScore: number): number {
    const config = this.getLevelConfig(levelNumber);
    if (!config) return 0;
    return Math.min(100, (currentScore / config.targetScore) * 100);
  }
}