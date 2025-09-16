export interface TypingAction {
  word: string;
  action: 'shoot' | 'reload' | 'special';
  duration: number;
}

export interface TypingState {
  currentAction: string;
  actionStartTime: number;
  isActive: boolean;
  lastShotTime: number;
  shotCount: number;
  accuracy: number;
}

export class TypingController {
  private scene: Phaser.Scene;
  private typingState: TypingState;
  private wordToActionMap: Map<string, string>;
  private currentWord: string = '';
  private inputElement: HTMLInputElement;
  private uiContainer: HTMLDivElement;
  private targetWordElement: HTMLDivElement;
  private historyElement: HTMLDivElement;
  private statsElement: HTMLDivElement;
  private wordHistory: string[] = [];
  private targetWords: string[] = [];
  private onShootCallback: ((targetX: number, targetY: number) => void) | null = null;
  
  // Shooting-focused action words
  private actionWords = {
    shoot: ['fire', 'shoot', 'bang', 'blast', 'hit', 'zap', 'pow', 'boom'],
    reload: ['reload', 'ammo', 'clip', 'mag'],
    special: ['laser', 'rocket', 'nuke', 'mega']
  };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.typingState = {
      currentAction: '',
      actionStartTime: 0,
      isActive: false,
      lastShotTime: 0,
      shotCount: 0,
      accuracy: 0
    };
    
    this.setupWordMapping();
    this.createUI();
    this.generateNewTargetWord();
  }

  private setupWordMapping(): void {
    this.wordToActionMap = new Map();
    
    Object.entries(this.actionWords).forEach(([action, words]) => {
      words.forEach(word => {
        this.wordToActionMap.set(word.toLowerCase(), action);
      });
    });
  }

  private createUI(): void {
    // Create main UI container
    this.uiContainer = document.createElement('div');
    this.uiContainer.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.8);
      padding: 20px;
      border-radius: 10px;
      font-family: 'Courier New', monospace;
      color: white;
      z-index: 1000;
      min-width: 400px;
      text-align: center;
    `;

    // Target word display
    this.targetWordElement = document.createElement('div');
    this.targetWordElement.style.cssText = `
      font-size: 24px;
      font-weight: bold;
      color: #FFD700;
      margin-bottom: 10px;
    `;
    this.uiContainer.appendChild(this.targetWordElement);

    // Action hint
    const actionHint = document.createElement('div');
    actionHint.style.cssText = `
      font-size: 14px;
      color: #CCCCCC;
      margin-bottom: 15px;
    `;
    actionHint.textContent = 'Type the word above to move!';
    this.uiContainer.appendChild(actionHint);

    // Input field
    this.inputElement = document.createElement('input');
    this.inputElement.type = 'text';
    this.inputElement.placeholder = 'Type here...';
    this.inputElement.style.cssText = `
      width: 300px;
      padding: 10px;
      font-size: 18px;
      font-family: 'Courier New', monospace;
      background: #333;
      color: white;
      border: 2px solid #666;
      border-radius: 5px;
      text-align: center;
      margin-bottom: 15px;
    `;

    this.inputElement.addEventListener('input', (e) => {
      this.currentWord = (e.target as HTMLInputElement).value.toLowerCase();
      this.updateInputValidation();
    });

    this.inputElement.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.handleWordSubmit();
      }
    });

    this.uiContainer.appendChild(this.inputElement);

    // Word history
    this.historyElement = document.createElement('div');
    this.historyElement.style.cssText = `
      font-size: 12px;
      color: #888;
      margin-top: 10px;
    `;
    this.uiContainer.appendChild(this.historyElement);

    // Available actions help
    const helpElement = document.createElement('div');
    helpElement.style.cssText = `
      font-size: 10px;
      color: #666;
      margin-top: 10px;
      max-width: 350px;
      line-height: 1.4;
    `;
    helpElement.innerHTML = `
      <strong>Available Actions:</strong><br>
      Shoot: ${this.actionWords.shoot.join(', ')}<br>
      Reload: ${this.actionWords.reload.join(', ')}<br>
      Special: ${this.actionWords.special.join(', ')}
    `;
    this.uiContainer.appendChild(helpElement);

    document.body.appendChild(this.uiContainer);
    
    // Focus input
    setTimeout(() => this.inputElement.focus(), 100);
  }

  private updateInputValidation(): void {
    const isValid = this.wordToActionMap.has(this.currentWord);
    this.inputElement.style.borderColor = isValid ? '#4CAF50' : '#666';
    
    if (isValid) {
      this.inputElement.style.backgroundColor = '#2E7D32';
    } else {
      this.inputElement.style.backgroundColor = '#333';
    }
  }

  private generateNewTargetWord(): void {
    const allWords: string[] = [];
    Object.values(this.actionWords).forEach(wordArray => {
      allWords.push(...wordArray);
    });
    const randomWord = allWords[Math.floor(Math.random() * allWords.length)];
    this.targetWordElement.textContent = randomWord.toUpperCase();
    
    // Show action hint
    const action = this.wordToActionMap.get(randomWord);
    const actionHint = this.uiContainer.querySelector('div:nth-child(2)') as HTMLDivElement;
    if (actionHint) {
      actionHint.textContent = `Action: ${action?.toUpperCase()} - Type "${randomWord}" to ${action}!`;
    }
  }

  private handleWordSubmit(): void {
    if (!this.currentWord.trim()) return;

    const action = this.wordToActionMap.get(this.currentWord);
    
    // Add to history
    this.wordHistory.unshift(this.currentWord);
    this.wordHistory = this.wordHistory.slice(0, 5); // Keep last 5 words
    this.updateHistoryDisplay();

    if (action) {
      this.executeAction(action);
      this.generateNewTargetWord();
    }

    // Clear input
    this.inputElement.value = '';
    this.currentWord = '';
    this.updateInputValidation();
  }

  private updateHistoryDisplay(): void {
    this.historyElement.innerHTML = 'Recent: ' + 
      this.wordHistory.map(word => {
        const action = this.wordToActionMap.get(word);
        const color = action ? '#4CAF50' : '#F44336';
        return `<span style="color: ${color}">${word}→${action || '?'}</span>`;
      }).join(' | ');
  }

  private executeAction(action: string): void {
    this.typingState = {
      currentAction: action,
      actionStartTime: this.scene.time.now,
      isActive: true,
      lastShotTime: this.scene.time.now,
      shotCount: this.typingState.shotCount + 1,
      accuracy: this.typingState.accuracy
    };

    // Handle shooting action
    if (action === 'shoot' && this.onShootCallback) {
      // Shoot at center of screen or closest enemy
      const centerX = this.scene.cameras.main.width / 2;
      const centerY = this.scene.cameras.main.height / 2;
      this.onShootCallback(centerX, centerY);
    }

    // Action will be active for 500ms for shooting
    this.scene.time.delayedCall(500, () => {
      this.typingState.isActive = false;
      this.typingState.currentAction = '';
    }, [], this);
  }

  public update(): void {
    // This method is called from the scene's update loop
    // The typing state is managed internally through timed callbacks
  }

  public isActionActive(action: string): boolean {
    return this.typingState.isActive && this.typingState.currentAction === action;
  }

  public getCurrentAction(): string {
    return this.typingState.isActive ? this.typingState.currentAction : '';
  }

  public getActionState(): TypingState {
    return { ...this.typingState };
  }

  public destroy(): void {
    if (this.uiContainer && this.uiContainer.parentNode) {
      this.uiContainer.parentNode.removeChild(this.uiContainer);
    }
  }

  // Helper methods for shooting game controls
  public isShootActive(): boolean {
    return this.isActionActive('shoot');
  }

  public isReloadActive(): boolean {
    return this.isActionActive('reload');
  }

  public isSpecialActive(): boolean {
    return this.isActionActive('special');
  }

  public setShootCallback(callback: (targetX: number, targetY: number) => void): void {
    this.onShootCallback = callback;
  }

  public getStats(): { shots: number; accuracy: number } {
    return {
      shots: this.typingState.shotCount,
      accuracy: this.typingState.accuracy
    };
  }
}