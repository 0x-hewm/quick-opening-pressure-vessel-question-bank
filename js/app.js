/**
 * 主应用模块
 * 负责页面路由、事件绑定、界面更新等
 */

const App = {
  // 当前页面
  currentPage: 'home',
  
  // 设置
  settings: {
    totalQuestions: 50,
    useCustomDistribution: false,
    distribution: [],
    feedbackMode: 'deferred' // 'instant'=练习模式(即时反馈), 'deferred'=考试模式(延迟反馈)
  },
  
  // 触摸事件相关
  touchStartX: 0,
  touchStartY: 0,
  
  // 标记是否正在手动编辑章节分配
  isManuallyEditingDistribution: false,
  
  /**
   * 初始化应用
   */
  async init() {
    try {
      // 显示加载提示
      this.showLoading('加载题库中...');
      
      // 加载题库
      await QuestionBank.load();
      
      // 加载设置
      this.loadSettings();
      
      // 检查是否有未完成的试卷
      const hasPaper = Exam.restorePaper();
      
      // 隐藏加载提示
      this.hideLoading();
      
      // 绑定事件
      this.bindEvents();
      
      // 显示首页或答题页
      if (hasPaper) {
        this.showConfirmDialog(
          '发现未完成的考试',
          '是否继续上次的考试?',
          () => this.showPage('exam'),
          () => {
            Exam.clearPaper();
            this.showPage('home');
          }
        );
      } else {
        this.showPage('home');
      }
      
    } catch (error) {
      console.error('初始化失败:', error);
      this.hideLoading();
      this.showError('加载失败: ' + error.message);
    }
  },

  /**
   * 绑定事件
   */
  bindEvents() {
    // 首页按钮
    this.on('btn-start-exam', 'click', () => this.startExam());
    this.on('btn-settings', 'click', () => this.showPage('settings'));
    
    // 设置页按钮
    this.on('btn-save-settings', 'click', () => this.saveSettings());
    this.on('btn-cancel-settings', 'click', () => this.showPage('home'));
    this.on('toggle-advanced', 'click', () => this.toggleAdvancedSettings());
    this.on('input-total-questions', 'input', (e) => this.onTotalQuestionsChange(e));
    this.on('input-total-questions', 'blur', (e) => this.onTotalQuestionsBlur(e));
    
    // 答题页按钮
    this.on('btn-prev-question', 'click', () => this.prevQuestion());
    this.on('btn-next-question', 'click', () => this.nextQuestion());
    this.on('btn-show-sheet', 'click', () => this.showPage('sheet'));
    this.on('btn-submit-exam', 'click', () => this.showSubmitConfirm());
    
    // 答题卡页按钮
    this.on('btn-back-to-exam', 'click', () => this.showPage('exam'));
    this.on('btn-confirm-submit', 'click', () => this.submitExam());
    
    // 成绩页按钮
    this.on('btn-view-errors', 'click', () => this.showPage('errors'));
    this.on('btn-restart-exam', 'click', () => this.showPage('home'));
    
    // 错题页按钮
    this.on('btn-back-to-result', 'click', () => this.showPage('result'));
    this.on('btn-prev-error', 'click', () => this.prevError());
    this.on('btn-next-error', 'click', () => this.nextError());
    
    // 答题页触摸事件
    const examContent = document.getElementById('exam-content');
    if (examContent) {
      examContent.addEventListener('touchstart', (e) => this.onTouchStart(e));
      examContent.addEventListener('touchend', (e) => this.onTouchEnd(e));
    }
    
    // 键盘事件
    document.addEventListener('keydown', (e) => this.onKeyDown(e));
  },

  /**
   * 绑定事件的辅助方法
   */
  on(id, event, handler) {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener(event, handler);
    }
  },

  /**
   * 显示页面
   */
  showPage(pageName) {
    // 隐藏所有页面
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    // 显示指定页面
    const targetPage = document.getElementById(`page-${pageName}`);
    if (targetPage) {
      targetPage.classList.add('active');
      this.currentPage = pageName;
      
      // 渲染页面内容
      this.renderPage(pageName);
    }
  },

  /**
   * 渲染页面内容
   */
  renderPage(pageName) {
    switch (pageName) {
      case 'home':
        this.renderHomePage();
        break;
      case 'settings':
        this.renderSettingsPage();
        break;
      case 'exam':
        this.renderExamPage();
        break;
      case 'sheet':
        this.renderSheetPage();
        break;
      case 'result':
        this.renderResultPage();
        break;
      case 'errors':
        this.renderErrorsPage();
        break;
    }
  },

  /**
   * 渲染首页
   */
  renderHomePage() {
    const stats = QuestionBank.getStatistics();
    const container = document.getElementById('home-stats');
    
    if (container && stats) {
      let html = `
        <div class="stats-item">
          <div class="stats-label">总题数</div>
          <div class="stats-value">${stats.total}</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">判断题</div>
          <div class="stats-value">${stats.chapters.reduce((sum, c) => sum + c.judgmentCount, 0)}</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">单选题</div>
          <div class="stats-value">${stats.chapters.reduce((sum, c) => sum + c.choiceCount, 0)}</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">章节数</div>
          <div class="stats-value">${stats.chapterCount}</div>
        </div>
      `;
      
      container.innerHTML = html;
    }
  },

  /**
   * 渲染设置页
   */
  renderSettingsPage() {
    // 渲染总题数
    const inputTotal = document.getElementById('input-total-questions');
    if (inputTotal) {
      inputTotal.value = this.settings.totalQuestions;
    }
    
    // 渲染答题模式
    const modeRadios = document.querySelectorAll('input[name="feedback-mode"]');
    modeRadios.forEach(radio => {
      radio.checked = (radio.value === this.settings.feedbackMode);
    });
    
    // 渲染高级设置
    this.renderAdvancedSettings();
  },

  /**
   * 渲染高级设置
   */
  renderAdvancedSettings() {
    const container = document.getElementById('advanced-settings-content');
    if (!container) return;
    
    const distribution = QuestionBank.getDefaultDistribution(this.settings.totalQuestions);
    const chapters = QuestionBank.getChapters();
    
    let html = '';
    distribution.forEach((item, index) => {
      const chapter = chapters[index];
      html += `
        <div class="chapter-setting">
          <div class="chapter-name">${item.name}</div>
          <div class="chapter-info">共 ${item.maxCount} 题</div>
          <div class="chapter-input">
            <label>抽取:</label>
            <input type="number" 
                   class="chapter-count-input" 
                   data-chapter="${item.name}"
                   value="${item.count}" 
                   min="0" 
                   max="${item.maxCount}">
            <span>题</span>
          </div>
        </div>
      `;
    });
    
    html += `
      <div class="total-count">
        合计: <span id="total-count-display">${this.settings.totalQuestions}</span> 题
      </div>
    `;
    
    container.innerHTML = html;
    
    // 绑定章节输入事件
    const inputs = container.querySelectorAll('.chapter-count-input');
    inputs.forEach(input => {
      input.addEventListener('input', () => this.onChapterCountChange());
      input.addEventListener('blur', (e) => this.onChapterCountBlur(e));
    });
  },

  /**
   * 总题数变化
   */
  onTotalQuestionsChange(e) {
    const value = e.target.value.trim();
    
    // 允许空值，用户可能正在清空重新输入
    if (value === '') {
      return;
    }
    
    const numValue = parseInt(value);
    const maxValue = QuestionBank.data.total;
    
    // 只验证范围，不强制修改值
    if (!isNaN(numValue)) {
      if (numValue > maxValue) {
        e.target.value = maxValue;
        this.settings.totalQuestions = maxValue;
      } else if (numValue >= 1) {
        this.settings.totalQuestions = numValue;
      }
      
      // 更新高级设置（仅当高级设置处于收起状态或刚打开时才重新渲染）
      const content = document.getElementById('advanced-settings-content');
      const isVisible = content && content.style.display === 'block';
      
      if (isVisible && !this.isManuallyEditingDistribution) {
        this.renderAdvancedSettings();
      }
    }
  },

  /**
   * 总题数失去焦点时验证
   */
  onTotalQuestionsBlur(e) {
    const value = e.target.value.trim();
    const maxValue = QuestionBank.data.total;
    
    // 如果为空或无效，恢复为最小值1
    if (value === '' || isNaN(parseInt(value)) || parseInt(value) < 1) {
      e.target.value = 1;
      this.settings.totalQuestions = 1;
    } else {
      const numValue = parseInt(value);
      if (numValue > maxValue) {
        e.target.value = maxValue;
        this.settings.totalQuestions = maxValue;
      } else {
        this.settings.totalQuestions = numValue;
      }
    }
    
    // 失去焦点时更新高级设置
    const content = document.getElementById('advanced-settings-content');
    const isVisible = content && content.style.display === 'block';
    
    if (isVisible && !this.isManuallyEditingDistribution) {
      this.renderAdvancedSettings();
    }
  },

  /**
   * 章节数量变化
   */
  onChapterCountChange() {
    // 标记为手动编辑状态
    this.isManuallyEditingDistribution = true;
    
    const inputs = document.querySelectorAll('.chapter-count-input');
    let total = 0;
    
    inputs.forEach(input => {
      const value = input.value.trim();
      
      // 允许空值
      if (value === '') {
        return;
      }
      
      const numValue = parseInt(value);
      const max = parseInt(input.max) || 0;
      
      if (!isNaN(numValue) && numValue > max) {
        input.value = max;
        total += max;
      } else if (!isNaN(numValue) && numValue >= 0) {
        total += numValue;
      }
    });
    
    // 更新显示
    const display = document.getElementById('total-count-display');
    if (display) {
      display.textContent = total;
    }
    
    // 更新总题数输入框（但不触发 input 事件，避免循环）
    const inputTotal = document.getElementById('input-total-questions');
    if (inputTotal && inputTotal.value != total) {
      inputTotal.value = total;
      this.settings.totalQuestions = total;
    }
  },

  /**
   * 章节输入框失去焦点时验证
   */
  onChapterCountBlur(e) {
    const value = e.target.value.trim();
    const max = parseInt(e.target.max) || 0;
    
    // 如果为空或无效，设为0
    if (value === '' || isNaN(parseInt(value)) || parseInt(value) < 0) {
      e.target.value = 0;
    } else {
      const numValue = parseInt(value);
      if (numValue > max) {
        e.target.value = max;
      }
    }
    
    // 重新计算总数
    this.onChapterCountChange();
  },

  /**
   * 切换高级设置
   */
  toggleAdvancedSettings() {
    const content = document.getElementById('advanced-settings-content');
    const toggle = document.getElementById('toggle-advanced');
    
    if (content && toggle) {
      const isHidden = content.style.display === 'none' || content.style.display === '';
      content.style.display = isHidden ? 'block' : 'none';
      toggle.textContent = isHidden ? '收起高级设置 ▲' : '展开高级设置 ▼';
      this.settings.useCustomDistribution = isHidden;
      
      // 展开时重置手动编辑标记
      if (isHidden) {
        this.isManuallyEditingDistribution = false;
      }
    }
  },

  /**
   * 保存设置
   */
  saveSettings() {
    // 保存答题模式
    const selectedMode = document.querySelector('input[name="feedback-mode"]:checked');
    if (selectedMode) {
      this.settings.feedbackMode = selectedMode.value;
    }
    
    // 保存章节分配
    if (this.settings.useCustomDistribution) {
      const inputs = document.querySelectorAll('.chapter-count-input');
      this.settings.distribution = [];
      
      inputs.forEach(input => {
        const name = input.dataset.chapter;
        const count = parseInt(input.value) || 0;
        this.settings.distribution.push({ name, count });
      });
    }
    
    // 保存到本地
    Utils.saveToStorage('examSettings', this.settings);
    
    // 返回首页
    this.showPage('home');
    this.showToast('设置已保存');
  },

  /**
   * 加载设置
   */
  loadSettings() {
    const saved = Utils.getFromStorage('examSettings');
    if (saved) {
      this.settings = { ...this.settings, ...saved };
    } else {
      // 使用默认设置
      this.settings = {
        totalQuestions: 50,
        useCustomDistribution: false,
        distribution: [],
        feedbackMode: 'deferred'
      };
    }
  },

  /**
   * 开始考试
   */
  startExam() {
    try {
      // 生成试卷
      if (this.settings.useCustomDistribution && this.settings.distribution.length > 0) {
        Exam.generatePaper(this.settings.distribution);
      } else {
        Exam.generatePaper(this.settings.totalQuestions);
      }
      
      // 显示答题页
      this.showPage('exam');
      
    } catch (error) {
      console.error('生成试卷失败:', error);
      this.showError('生成试卷失败: ' + error.message);
    }
  },

  /**
   * 渲染答题页
   */
  renderExamPage() {
    const question = Exam.getCurrentQuestion();
    if (!question) return;
    
    const progress = Exam.getProgress();
    const currentAnswer = Exam.getCurrentAnswer();
    
    // 更新题号
    const questionNumber = document.getElementById('question-number');
    if (questionNumber) {
      questionNumber.textContent = `题目 ${Exam.currentIndex + 1}/${Exam.paper.length}`;
    }
    
    // 更新进度条
    const progressBar = document.getElementById('progress-bar');
    if (progressBar) {
      progressBar.style.width = progress.percentage + '%';
    }
    
    // 更新题目内容
    const chapterEl = document.getElementById('question-chapter');
    const contentEl = document.getElementById('question-content');
    
    if (chapterEl) chapterEl.textContent = question.chapter;
    if (contentEl) contentEl.textContent = question.question;
    
    // 更新选项
    const optionsEl = document.getElementById('question-options');
    if (optionsEl && question.options) {
      let html = '';
      Object.entries(question.options).forEach(([key, value]) => {
        const checked = currentAnswer === key ? 'checked' : '';
        html += `
          <label class="option ${checked}">
            <input type="radio" 
                   name="answer" 
                   value="${key}" 
                   ${checked}
                   onchange="App.onAnswerChange('${key}')">
            <span class="option-label">${key}.</span>
            <span class="option-text">${value}</span>
          </label>
        `;
      });
      optionsEl.innerHTML = html;
    }
    
    // 处理即时反馈显示
    const feedbackEl = document.getElementById('instant-feedback');
    if (feedbackEl) {
      if (this.settings.feedbackMode === 'instant' && currentAnswer) {
        // 练习模式且已作答：显示反馈
        this.showInstantFeedback(currentAnswer);
      } else {
        // 考试模式或未作答：隐藏反馈
        feedbackEl.style.display = 'none';
      }
    }
    
    // 更新按钮状态
    const btnPrev = document.getElementById('btn-prev-question');
    const btnNext = document.getElementById('btn-next-question');
    
    if (btnPrev) {
      btnPrev.disabled = Exam.currentIndex === 0;
    }
    
    if (btnNext) {
      if (Exam.currentIndex === Exam.paper.length - 1) {
        btnNext.textContent = '交卷';
        btnNext.classList.add('btn-danger');
        btnNext.classList.remove('btn-primary');
      } else {
        btnNext.textContent = '下一题';
        btnNext.classList.add('btn-primary');
        btnNext.classList.remove('btn-danger');
      }
    }
  },

  /**
   * 答案改变
   */
  onAnswerChange(answer) {
    Exam.saveAnswer(Exam.currentIndex, answer);
    
    // 更新选项样式
    const options = document.querySelectorAll('.option');
    options.forEach(option => {
      const input = option.querySelector('input');
      if (input && input.checked) {
        option.classList.add('checked');
      } else {
        option.classList.remove('checked');
      }
    });
    
    // 练习模式：立即显示反馈
    if (this.settings.feedbackMode === 'instant') {
      this.showInstantFeedback(answer);
    }
    
    // 更新进度条
    const progress = Exam.getProgress();
    const progressBar = document.getElementById('progress-bar');
    if (progressBar) {
      progressBar.style.width = progress.percentage + '%';
    }
  },

  /**
   * 显示即时反馈（练习模式）
   */
  showInstantFeedback(userAnswer) {
    const question = Exam.getCurrentQuestion();
    if (!question) return;
    
    const isCorrect = userAnswer === question.answer;
    const feedbackEl = document.getElementById('instant-feedback');
    
    if (!feedbackEl) return;
    
    // 标记选项的正确/错误状态
    const options = document.querySelectorAll('.option');
    options.forEach(option => {
      const input = option.querySelector('input');
      const value = input.value;
      
      // 移除旧的class
      option.classList.remove('correct', 'wrong');
      
      // 如果是正确答案，标记为绿色
      if (value === question.answer) {
        option.classList.add('correct');
      }
      // 如果是用户选择的错误答案，标记为红色
      else if (value === userAnswer && !isCorrect) {
        option.classList.add('wrong');
      }
    });
    
    // 显示反馈信息
    feedbackEl.style.display = 'block';
    feedbackEl.className = 'instant-feedback ' + (isCorrect ? 'correct' : 'wrong');
    
    if (isCorrect) {
      feedbackEl.innerHTML = `
        <div><span class="feedback-icon">✓</span> 回答正确！</div>
      `;
    } else {
      const correctOption = question.options[question.answer];
      feedbackEl.innerHTML = `
        <div><span class="feedback-icon">✗</span> 回答错误！</div>
        <div class="correct-answer">正确答案：${question.answer}. ${correctOption}</div>
      `;
    }
  },

  /**
   * 上一题
   */
  prevQuestion() {
    if (Exam.prevQuestion()) {
      this.renderExamPage();
    }
  },

  /**
   * 下一题
   */
  nextQuestion() {
    // 如果是最后一题，显示交卷确认
    if (Exam.currentIndex === Exam.paper.length - 1) {
      this.showSubmitConfirm();
    } else if (Exam.nextQuestion()) {
      this.renderExamPage();
    }
  },

  /**
   * 渲染答题卡页
   */
  renderSheetPage() {
    const sheet = Exam.getAnswerSheet();
    const container = document.getElementById('answer-sheet');
    
    if (container) {
      let html = '<div class="sheet-grid">';
      
      sheet.forEach(item => {
        let className = item.answered ? 'answered' : 'unanswered';
        
        // 练习模式：显示对错标记
        if (this.settings.feedbackMode === 'instant' && item.answered) {
          const question = Exam.paper[item.index];
          const isCorrect = item.answer === question.answer;
          className = isCorrect ? 'correct' : 'wrong';
        }
        
        html += `
          <div class="sheet-item ${className}" 
               onclick="App.goToQuestionFromSheet(${item.index})">
            ${item.number}
          </div>
        `;
      });
      
      html += '</div>';
      container.innerHTML = html;
    }
    
    // 更新统计
    const progress = Exam.getProgress();
    const statsEl = document.getElementById('sheet-stats');
    if (statsEl) {
      if (this.settings.feedbackMode === 'instant') {
        // 练习模式：显示正确/错误数
        let correctCount = 0;
        let wrongCount = 0;
        
        sheet.forEach(item => {
          if (item.answered) {
            const question = Exam.paper[item.index];
            if (item.answer === question.answer) {
              correctCount++;
            } else {
              wrongCount++;
            }
          }
        });
        
        statsEl.innerHTML = `
          正确: <span style="color: var(--success-color);">${correctCount}</span> / 
          错误: <span style="color: var(--danger-color);">${wrongCount}</span> / 
          未答: ${progress.total - progress.answered}
        `;
      } else {
        // 考试模式：只显示已答/未答
        statsEl.textContent = `已答: ${progress.answered}/${progress.total}`;
      }
    }
  },

  /**
   * 从答题卡跳转到题目
   */
  goToQuestionFromSheet(index) {
    Exam.goToQuestion(index);
    this.showPage('exam');
  },

  /**
   * 显示交卷确认
   */
  showSubmitConfirm() {
    const unanswered = Exam.getUnansweredQuestions();
    
    if (unanswered.length > 0) {
      this.showConfirmDialog(
        '提示',
        `还有 ${unanswered.length} 题未作答，确定要交卷吗？`,
        () => this.submitExam(),
        null
      );
    } else {
      this.showConfirmDialog(
        '确认交卷',
        '确定要交卷吗？',
        () => this.submitExam(),
        null
      );
    }
  },

  /**
   * 交卷
   */
  submitExam() {
    try {
      this.currentResult = Exam.submit();
      this.showPage('result');
    } catch (error) {
      this.showError('交卷失败: ' + error.message);
    }
  },

  /**
   * 渲染成绩页
   */
  renderResultPage() {
    if (!this.currentResult) return;
    
    const result = this.currentResult;
    
    // 显示分数
    const scoreEl = document.getElementById('result-score');
    if (scoreEl) {
      scoreEl.textContent = result.score;
    }
    
    // 显示统计
    const statsEl = document.getElementById('result-stats');
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="result-stat">
          <span class="label">正确:</span>
          <span class="value">${result.correctCount}/${result.total}</span>
        </div>
        <div class="result-stat">
          <span class="label">错误:</span>
          <span class="value">${result.errorCount}</span>
        </div>
        <div class="result-stat">
          <span class="label">正确率:</span>
          <span class="value">${result.score}%</span>
        </div>
        <div class="result-stat">
          <span class="label">用时:</span>
          <span class="value">${result.duration}</span>
        </div>
      `;
    }
    
    // 显示各章节情况
    const chapterStatsEl = document.getElementById('chapter-stats');
    if (chapterStatsEl) {
      let html = '';
      Object.entries(result.chapterStats).forEach(([chapter, stats]) => {
        const percentage = Utils.percentage(stats.correct, stats.total, 0);
        html += `
          <div class="chapter-stat">
            <div class="chapter-name">${chapter}</div>
            <div class="chapter-result">
              ${stats.correct}/${stats.total} (${percentage}%)
            </div>
          </div>
        `;
      });
      chapterStatsEl.innerHTML = html;
    }
    
    // 显示/隐藏查看错题按钮
    const btnViewErrors = document.getElementById('btn-view-errors');
    if (btnViewErrors) {
      btnViewErrors.style.display = result.errorCount > 0 ? 'block' : 'none';
    }
  },

  /**
   * 渲染错题页
   */
  renderErrorsPage() {
    if (!this.currentResult || !this.currentResult.errors) return;
    
    this.currentErrorIndex = this.currentErrorIndex || 0;
    const error = this.currentResult.errors[this.currentErrorIndex];
    
    if (!error) return;
    
    const question = error.question;
    
    // 更新题号
    const errorNumber = document.getElementById('error-number');
    if (errorNumber) {
      errorNumber.textContent = `错题 ${this.currentErrorIndex + 1}/${this.currentResult.errors.length}`;
    }
    
    // 更新题目信息
    const chapterEl = document.getElementById('error-chapter');
    const questionEl = document.getElementById('error-question');
    
    if (chapterEl) chapterEl.textContent = question.chapter;
    if (questionEl) questionEl.textContent = question.question;
    
    // 更新选项
    const optionsEl = document.getElementById('error-options');
    if (optionsEl && question.options) {
      let html = '';
      Object.entries(question.options).forEach(([key, value]) => {
        let className = '';
        if (key === question.answer) {
          className = 'correct';
        } else if (key === error.userAnswer) {
          className = 'wrong';
        }
        
        html += `
          <div class="option ${className}">
            <span class="option-label">${key}.</span>
            <span class="option-text">${value}</span>
          </div>
        `;
      });
      optionsEl.innerHTML = html;
    }
    
    // 更新答案说明
    const answerEl = document.getElementById('error-answer');
    if (answerEl) {
      answerEl.innerHTML = `
        <div class="answer-item wrong">你的答案: ${error.userAnswer}</div>
        <div class="answer-item correct">正确答案: ${question.answer}</div>
      `;
    }
    
    // 更新按钮状态
    const btnPrev = document.getElementById('btn-prev-error');
    const btnNext = document.getElementById('btn-next-error');
    
    if (btnPrev) {
      btnPrev.disabled = this.currentErrorIndex === 0;
    }
    
    if (btnNext) {
      btnNext.disabled = this.currentErrorIndex === this.currentResult.errors.length - 1;
    }
  },

  /**
   * 上一个错题
   */
  prevError() {
    if (this.currentErrorIndex > 0) {
      this.currentErrorIndex--;
      this.renderErrorsPage();
    }
  },

  /**
   * 下一个错题
   */
  nextError() {
    if (this.currentErrorIndex < this.currentResult.errors.length - 1) {
      this.currentErrorIndex++;
      this.renderErrorsPage();
    }
  },

  /**
   * 触摸开始
   */
  onTouchStart(e) {
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
  },

  /**
   * 触摸结束
   */
  onTouchEnd(e) {
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const diffX = this.touchStartX - touchEndX;
    const diffY = this.touchStartY - touchEndY;
    
    // 判断是横向滑动还是纵向滑动
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
      if (diffX > 0) {
        // 左滑 - 下一题
        this.nextQuestion();
      } else {
        // 右滑 - 上一题
        this.prevQuestion();
      }
    }
  },

  /**
   * 键盘事件
   */
  onKeyDown(e) {
    if (this.currentPage === 'exam') {
      if (e.key === 'ArrowLeft') {
        this.prevQuestion();
      } else if (e.key === 'ArrowRight') {
        this.nextQuestion();
      }
    } else if (this.currentPage === 'errors') {
      if (e.key === 'ArrowLeft') {
        this.prevError();
      } else if (e.key === 'ArrowRight') {
        this.nextError();
      }
    }
  },

  /**
   * 显示加载提示
   */
  showLoading(message = '加载中...') {
    const loading = document.getElementById('loading');
    const loadingText = document.getElementById('loading-text');
    
    if (loading) loading.style.display = 'flex';
    if (loadingText) loadingText.textContent = message;
  },

  /**
   * 隐藏加载提示
   */
  hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) loading.style.display = 'none';
  },

  /**
   * 显示提示消息
   */
  showToast(message, duration = 2000) {
    const toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = message;
      toast.classList.add('show');
      
      setTimeout(() => {
        toast.classList.remove('show');
      }, duration);
    }
  },

  /**
   * 显示错误消息
   */
  showError(message) {
    alert(message);
  },

  /**
   * 显示确认对话框
   */
  showConfirmDialog(title, message, onConfirm, onCancel) {
    if (confirm(`${title}\n\n${message}`)) {
      if (onConfirm) onConfirm();
    } else {
      if (onCancel) onCancel();
    }
  }
};

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
